import json
from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app import audit, services
from app.audit import audit_ledger, run_snapshot_audit
from app.db import Base
from app.models import Booking, CommunityTask, Fund, LedgerEntry, Offer, StateLock, User

ALICE = 'user-alice'
BOB = 'user-bob'
FUND_LIMIT = 5000
TOTAL_CHECKS = 13
MOMENT = datetime(2030, 1, 1, tzinfo=timezone.utc)


def make_user(user_id, available, held=0):
    return User(id=user_id, name=user_id, email=f'{user_id}@example.invalid', password_hash='fixture',
                available_units=available, held_units=held)


def make_offer(offer_id, provider_id, price, founder_backed=False, pledge=0):
    return Offer(id=offer_id, provider_id=provider_id, title=offer_id, description='fixture', category='learning',
                 minutes=60, skill=0, mental=0, physical=0, price_units=price, status='approved',
                 founder_backed=founder_backed, pledge_remaining_units=pledge)


def make_booking(booking_id, offer_id, customer_id, provider_id, price, status, settled=None):
    return Booking(id=booking_id, offer_id=offer_id, customer_id=customer_id, provider_id=provider_id,
                   title=booking_id, scope='fixture', minutes=60, price_units=price, rule_version='FH-1',
                   status=status, scheduled_at=MOMENT, settled_units=settled)


def make_task(task_id, price, status):
    return CommunityTask(id=task_id, creator_id=ALICE, title=task_id, description='fixture', minutes=60,
                         skill=0, mental=0, physical=0, price_units=price, status=status)


def make_entry(operation_id, account_id, amount, kind='fixture'):
    return LedgerEntry(operation_id=operation_id, account_id=account_id, amount_units=amount, kind=kind,
                       reference_id='fixture', description='fixture')


def seed_clean_state(db):
    """Alice: 1000 granted + 200 earned, 300 held by an active booking. Bob: 500 granted - 200 paid."""
    db.add_all([
        StateLock(id=1, version=0),
        Fund(id=1, balance_units=-1500, reserved_units=100),
        make_user(ALICE, available=900, held=300),
        make_user(BOB, available=300),
    ])
    db.flush()
    db.add_all([
        make_offer('offer-bob', BOB, 300),
        make_offer('offer-alice', ALICE, 200),
        make_offer('offer-backed', BOB, 100, founder_backed=True, pledge=2000),
    ])
    db.flush()
    db.add_all([
        make_booking('booking-active', 'offer-bob', ALICE, BOB, 300, 'confirmed'),
        make_booking('booking-done', 'offer-alice', BOB, ALICE, 200, 'completed', settled=200),
        make_booking('booking-cancelled', 'offer-alice', BOB, ALICE, 50, 'cancelled', settled=0),
        make_task('task-open', 100, 'open'),
        make_task('task-finished', 400, 'completed'),
        make_entry('grant:alice', 'fund', -1000), make_entry('grant:alice', ALICE, 1000),
        make_entry('grant:bob', 'fund', -500), make_entry('grant:bob', BOB, 500),
        make_entry('settle:booking-done', BOB, -200), make_entry('settle:booking-done', ALICE, 200),
        make_entry('release:booking-cancelled', BOB, 0),
    ])


@pytest.fixture
def engine():
    test_engine = create_engine('sqlite://', connect_args={'check_same_thread': False}, poolclass=StaticPool)
    Base.metadata.create_all(test_engine)
    yield test_engine
    test_engine.dispose()


@pytest.fixture
def db(engine, monkeypatch):
    monkeypatch.setattr(services, 'FUND_LIMIT_UNITS', FUND_LIMIT)
    with Session(engine) as session:
        seed_clean_state(session)
        session.commit()
        yield session


def codes(result):
    return sorted(violation['code'] for violation in result['violations'])


def test_clean_ledger_reports_ok(db):
    result = audit_ledger(db)
    assert result['violations'] == []
    assert result['ok'] is True
    assert result['checks'] == TOTAL_CHECKS
    assert datetime.fromisoformat(result['checked_at']).utcoffset() == timedelta(0)


def test_audit_does_not_mutate_state(db):
    audit_ledger(db)
    assert not db.new and not db.dirty and not db.deleted
    assert db.scalar(select(StateLock.version).where(StateLock.id == 1)) == 0


def test_operation_sum_corruption_is_detected(db):
    # Global ledger, wallets and fund stay consistent so only the per-operation check can fail.
    db.add_all([make_entry('bad:1', ALICE, 10), make_entry('bad:2', 'fund', -10)])
    db.get(User, ALICE).available_units += 10
    db.get(Fund, 1).balance_units -= 10
    db.commit()
    result = audit_ledger(db)
    assert codes(result) == ['operation_unbalanced', 'operation_unbalanced']
    assert {v['resource_id'] for v in result['violations']} == {'bad:1', 'bad:2'}
    assert result['ok'] is False


def test_unbalanced_global_sum_is_detected(db):
    db.add(make_entry('lonely', ALICE, 7))
    db.commit()
    result = audit_ledger(db)
    assert 'ledger_unbalanced' in codes(result)
    assert 'operation_unbalanced' in codes(result)


def test_user_wallet_drift_is_detected(db):
    db.get(User, ALICE).available_units += 1
    db.commit()
    result = audit_ledger(db)
    assert codes(result) == ['system_total_nonzero', 'user_wallet_drift']
    drift = next(v for v in result['violations'] if v['code'] == 'user_wallet_drift')
    assert drift['resource_id'] == ALICE


def test_unknown_account_is_detected_but_fund_is_allowed(db):
    db.add_all([make_entry('ghost:1', 'ghost-account', 10), make_entry('ghost:1', 'fund', -10)])
    db.get(Fund, 1).balance_units -= 10
    db.commit()
    result = audit_ledger(db)
    unknown = [v for v in result['violations'] if v['code'] == 'unknown_account']
    assert [v['resource_id'] for v in unknown] == ['ghost-account']
    assert codes(result) == ['system_total_nonzero', 'unknown_account']


def test_held_mismatch_is_detected(db):
    alice = db.get(User, ALICE)
    alice.held_units -= 50
    alice.available_units += 50
    db.commit()
    result = audit_ledger(db)
    assert codes(result) == ['hold_mismatch']
    assert result['violations'][0]['resource_id'] == ALICE


def test_fund_balance_drift_is_detected(db):
    db.get(Fund, 1).balance_units = -1400
    db.commit()
    assert 'fund_ledger_drift' in codes(audit_ledger(db))


def test_fund_reserved_must_match_reserving_tasks(db):
    db.get(Fund, 1).reserved_units = 0
    db.commit()
    assert codes(audit_ledger(db)) == ['fund_reserved_mismatch']


def test_fund_limit_is_enforced(db, monkeypatch):
    monkeypatch.setattr(services, 'FUND_LIMIT_UNITS', 1000)
    assert codes(audit_ledger(db)) == ['fund_over_limit']


def test_fund_backing_is_enforced(db):
    db.get(Offer, 'offer-backed').pledge_remaining_units = 1000
    db.commit()
    assert codes(audit_ledger(db)) == ['fund_over_backing']


def test_missing_fund_and_state_rows_are_reported(db):
    db.delete(db.get(Fund, 1))
    db.delete(db.get(StateLock, 1))
    db.commit()
    result = audit_ledger(db)
    assert codes(result) == ['fund_missing', 'state_lock_missing']
    assert result['checks'] == TOTAL_CHECKS - 5


def test_violations_expose_only_code_resource_and_message(db):
    db.get(User, ALICE).available_units += 1
    db.commit()
    for violation in audit_ledger(db)['violations']:
        assert set(violation) == {'code', 'resource_id', 'message'}
        assert 'example.invalid' not in json.dumps(violation)


def test_snapshot_audit_is_clean_and_restores_connection(engine, db):
    result = run_snapshot_audit(engine)
    assert result['ok'] is True
    with engine.connect() as connection:
        assert connection.exec_driver_sql('PRAGMA query_only').scalar() == 0


def test_cli_exit_zero_and_json_when_clean(engine, db, monkeypatch, capsys):
    monkeypatch.setattr(audit, 'engine', engine)
    assert audit.main() == 0
    assert json.loads(capsys.readouterr().out)['ok'] is True


def test_cli_exit_one_when_violations(engine, db, monkeypatch, capsys):
    db.get(User, ALICE).available_units += 1
    db.commit()
    monkeypatch.setattr(audit, 'engine', engine)
    assert audit.main() == 1
    assert json.loads(capsys.readouterr().out)['ok'] is False


def test_cli_exit_two_without_leaking_connection_details(tmp_path, monkeypatch, capsys):
    unreachable = tmp_path / 'missing-directory' / 'secret-name.db'
    broken = create_engine(f'sqlite:///{unreachable}')
    monkeypatch.setattr(audit, 'engine', broken)
    assert audit.main() == 2
    captured = capsys.readouterr()
    assert captured.out == ''
    assert 'Traceback' not in captured.err
    assert 'secret-name' not in captured.err
    broken.dispose()
