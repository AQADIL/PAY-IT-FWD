"""Read-only financial integrity auditor.

Run with ``python -m app.audit``. Exit codes: 0 clean, 1 violations found, 2 database error.
The audit never writes, never creates tables and never calls ``services.lock_state`` (which updates).
"""
import json
import sys
from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.engine import Connection, Engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from . import services
from .db import engine
from .models import Booking, CommunityTask, Fund, LedgerEntry, StateLock, User

FUND_ACCOUNT_ID = 'fund'
FUND_ROW_ID = 1
STATE_LOCK_ROW_ID = 1
RESERVING_TASK_STATUSES = ('open', 'claimed', 'submitted')


def _violation(code: str, resource_id: str, message: str) -> dict:
    return {'code': code, 'resource_id': str(resource_id), 'message': message}


def audit_ledger(db: Session) -> dict:
    """Verify ledger, wallet, hold and fund invariants using only SELECT statements.

    Consistency depends on the transaction the caller supplies. Under PostgreSQL READ COMMITTED every
    statement sees a different snapshot, so a live writer can make an online audit report a false
    violation (or miss one). Use ``run_snapshot_audit`` / the CLI, which read inside one REPEATABLE READ
    (PostgreSQL) or one read transaction (SQLite).
    """
    violations = []
    checks = 0

    checks += 1
    if db.scalar(select(func.count()).select_from(StateLock).where(StateLock.id == STATE_LOCK_ROW_ID)) == 0:
        violations.append(_violation('state_lock_missing', 'state_lock', 'Expected state_lock row 1 is missing'))

    checks += 1
    fund = db.execute(select(Fund.balance_units, Fund.reserved_units).where(Fund.id == FUND_ROW_ID)).one_or_none()
    if fund is None:
        violations.append(_violation('fund_missing', FUND_ACCOUNT_ID, 'Expected fund row 1 is missing'))

    amount_sum = func.sum(LedgerEntry.amount_units)

    checks += 1
    ledger_total = db.scalar(select(func.coalesce(amount_sum, 0)))
    if ledger_total != 0:
        violations.append(_violation('ledger_unbalanced', 'ledger',
                                     f'Ledger amounts sum to {ledger_total} units instead of 0'))

    checks += 1
    unbalanced = db.execute(select(LedgerEntry.operation_id, amount_sum)
                            .group_by(LedgerEntry.operation_id).having(amount_sum != 0)
                            .order_by(LedgerEntry.operation_id)).all()
    for operation_id, net in unbalanced:
        violations.append(_violation('operation_unbalanced', operation_id,
                                     f'Operation entries sum to {net} units instead of 0'))

    account_nets = {account_id: net for account_id, net in
                    db.execute(select(LedgerEntry.account_id, amount_sum).group_by(LedgerEntry.account_id))}
    users = db.execute(select(User.id, User.available_units, User.held_units).order_by(User.id)).all()
    user_ids = {user.id for user in users}
    active_holds = {customer_id: total for customer_id, total in
                    db.execute(select(Booking.customer_id, func.sum(Booking.price_units))
                               .where(Booking.status.in_(services.ACTIVE_STATUSES))
                               .group_by(Booking.customer_id))}

    checks += 1
    for account_id in sorted(account_nets):
        if account_id != FUND_ACCOUNT_ID and account_id not in user_ids:
            violations.append(_violation('unknown_account', account_id,
                                         f'Ledger account has no user and is not the fund; net {account_nets[account_id]} units'))

    checks += 1
    for user in users:
        ledger_net = account_nets.get(user.id, 0)
        wallet = user.available_units + user.held_units
        if ledger_net != wallet:
            violations.append(_violation('user_wallet_drift', user.id,
                                         f'Ledger net {ledger_net} differs from available+held {wallet}'))

    checks += 1
    for user in users:
        if user.available_units < 0 or user.held_units < 0:
            violations.append(_violation('negative_balance', user.id,
                                         f'available {user.available_units} or held {user.held_units} is negative'))

    checks += 1
    for user in users:
        expected_hold = active_holds.get(user.id, 0)
        if user.held_units != expected_hold:
            violations.append(_violation('hold_mismatch', user.id,
                                         f'Held {user.held_units} differs from active bookings {expected_hold}'))
    for customer_id in sorted(set(active_holds) - user_ids):
        violations.append(_violation('hold_mismatch', customer_id,
                                     f'Active bookings reserve {active_holds[customer_id]} units for a missing user'))

    if fund is None:
        return _result(violations, checks)

    balance, reserved = fund.balance_units, fund.reserved_units

    checks += 1
    fund_ledger_net = account_nets.get(FUND_ACCOUNT_ID, 0)
    if fund_ledger_net != balance:
        violations.append(_violation('fund_ledger_drift', FUND_ACCOUNT_ID,
                                     f'Fund ledger net {fund_ledger_net} differs from balance {balance}'))

    checks += 1
    system_total = sum(user.available_units + user.held_units for user in users) + balance
    if system_total != 0:
        violations.append(_violation('system_total_nonzero', 'ledger',
                                     f'User wallets plus fund balance equal {system_total} units instead of 0'))

    exposure = -balance + reserved

    checks += 1
    if exposure > services.FUND_LIMIT_UNITS:
        violations.append(_violation('fund_over_limit', FUND_ACCOUNT_ID,
                                     f'Fund debt plus reserved {exposure} exceeds limit {services.FUND_LIMIT_UNITS}'))

    checks += 1
    backing = services.backing_units(db)
    if exposure > backing:
        violations.append(_violation('fund_over_backing', FUND_ACCOUNT_ID,
                                     f'Fund debt plus reserved {exposure} exceeds founder backing {backing}'))

    checks += 1
    task_reserved = db.scalar(select(func.coalesce(func.sum(CommunityTask.price_units), 0))
                              .where(CommunityTask.status.in_(RESERVING_TASK_STATUSES)))
    if reserved != task_reserved:
        violations.append(_violation('fund_reserved_mismatch', FUND_ACCOUNT_ID,
                                     f'Fund reserved {reserved} differs from open/claimed/submitted tasks {task_reserved}'))

    return _result(violations, checks)


def _result(violations: list, checks: int) -> dict:
    return {'ok': not violations, 'checked_at': datetime.now(timezone.utc).isoformat(),
            'checks': checks, 'violations': violations}


def _begin_read_snapshot(connection: Connection) -> None:
    # All audit queries must see one snapshot; this has to be configured before the first statement.
    if connection.dialect.name == 'postgresql':
        connection.execution_options(isolation_level='REPEATABLE READ', postgresql_readonly=True)
    elif connection.dialect.name == 'sqlite':
        # pysqlite does not emit BEGIN before SELECT, so each query would otherwise get its own snapshot.
        connection.exec_driver_sql('PRAGMA query_only=ON')
        connection.exec_driver_sql('BEGIN')


def run_snapshot_audit(bind: Engine) -> dict:
    """Run ``audit_ledger`` in a single read-only snapshot transaction and always roll it back."""
    connection = bind.connect()
    try:
        _begin_read_snapshot(connection)
        with Session(bind=connection) as db:
            return audit_ledger(db)
    finally:
        connection.rollback()
        if connection.dialect.name == 'sqlite':
            connection.exec_driver_sql('PRAGMA query_only=OFF')
        connection.close()


def main() -> int:
    try:
        result = run_snapshot_audit(engine)
    except SQLAlchemyError as exc:
        # Only the exception class is printed: driver messages can contain connection details.
        print(f'Audit could not read the database ({type(exc).__name__}).', file=sys.stderr)
        return 2
    print(json.dumps(result, indent=2, sort_keys=True))
    return 0 if result['ok'] else 1


if __name__ == '__main__':
    raise SystemExit(main())
