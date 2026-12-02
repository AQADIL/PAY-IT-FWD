import hashlib
import json
import os
from datetime import timedelta
from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy import func, select, update

from .auth import utc
from .models import Booking, BookingEvent, CommunityTask, Fund, LedgerEntry, Offer, Operation, StateLock, User, now, uid
from .pricing import fh

FUND_LIMIT_UNITS = int(Decimal(os.environ.get('FUND_LIMIT_FH', '50')) * 100)
TASK_CLAIM_TTL_HOURS = max(1, min(720, int(os.environ.get('TASK_CLAIM_TTL_HOURS', '168'))))
ACTIVE_STATUSES = ('requested', 'confirmed', 'in_progress', 'awaiting_confirmation', 'disputed', 'review')


def lock_state(db):
    # A database-level serialization point protects cross-wallet invariants on both supported engines.
    db.execute(update(StateLock).where(StateLock.id == 1).values(version=StateLock.version + 1))
    db.expire_all()


def active(user):
    if user.suspended:
        raise HTTPException(403, 'Новые обмены временно ограничены. Обратитесь к модератору.')


def backing_units(db):
    return db.scalar(select(func.coalesce(func.sum(Offer.pledge_remaining_units), 0))
                     .where(Offer.founder_backed.is_(True), Offer.status == 'approved'))


def fingerprint(payload):
    return hashlib.sha256(json.dumps(payload, sort_keys=True, default=str, ensure_ascii=False).encode()).hexdigest()


def previous_operation(db, user_id, key, payload):
    op = db.scalar(select(Operation).where(Operation.actor_id == user_id, Operation.key == key))
    if op and op.fingerprint != fingerprint(payload):
        raise HTTPException(409, 'Этот идентификатор уже использован для другого действия')
    return op.resource_id if op else None


def record_operation(db, user_id, key, payload, resource_id):
    db.add(Operation(actor_id=user_id, key=key, fingerprint=fingerprint(payload), resource_id=resource_id))


def event(db, booking, actor_id, action, text=''):
    db.add(BookingEvent(booking_id=booking.id, actor_id=actor_id, action=action, text=text))


def journal(db, account_id, amount, kind, reference, description, operation_id=None):
    db.add(LedgerEntry(operation_id=operation_id or uid(), account_id=account_id, amount_units=amount,
                      kind=kind, reference_id=reference, description=description))


def settle(db, booking, provider_units, actor_id, reason=''):
    if booking.status in ('completed', 'resolved', 'cancelled'):
        raise HTTPException(409, 'Обмен уже закрыт')
    if provider_units < 0 or provider_units > booking.price_units:
        raise HTTPException(422, 'Сумма должна быть в пределах зарезервированной стоимости')
    customer = db.get(User, booking.customer_id)
    provider = db.get(User, booking.provider_id)
    if customer.held_units < booking.price_units:
        raise HTTPException(409, 'Резерв требует проверки администратором')
    customer.held_units -= booking.price_units
    customer.available_units += booking.price_units - provider_units
    operation_id = f'settle:{booking.id}'
    if provider_units:
        receiver_id = provider.id
        if booking.founder_backed:
            fund = db.get(Fund, 1)
            offer = db.get(Offer, booking.offer_id)
            if offer.pledge_remaining_units < provider_units or -fund.balance_units < provider_units:
                raise HTTPException(409, 'Обеспечение фонда требует проверки')
            offer.pledge_remaining_units -= provider_units
            fund.balance_units += provider_units
            receiver_id = 'fund'
        else:
            provider.available_units += provider_units
        journal(db, customer.id, -provider_units, 'payment', booking.id, booking.title, operation_id)
        journal(db, receiver_id, provider_units, 'earning', booking.id, booking.title, operation_id)
    else:
        journal(db, customer.id, 0, 'release', booking.id, booking.title, operation_id)
    booking.settled_units = provider_units
    booking.settled_at = now()
    booking.reason = reason
    booking.status = 'completed' if provider_units == booking.price_units else 'resolved'
    booking.resolved_by = actor_id if reason else None
    event(db, booking, actor_id, booking.status, reason)


def release(db, booking, actor_id, reason):
    if booking.status == 'cancelled':
        return
    customer = db.get(User, booking.customer_id)
    if customer.held_units < booking.price_units:
        raise HTTPException(409, 'Резерв требует проверки администратором')
    customer.held_units -= booking.price_units
    customer.available_units += booking.price_units
    booking.status = 'cancelled'
    booking.reason = reason
    booking.settled_units = 0
    journal(db, customer.id, 0, 'release', booking.id, booking.title, f'release:{booking.id}')
    event(db, booking, actor_id, 'cancelled', reason)


def process_due(db):
    lock_state(db)
    moment = now()
    count = 0
    for task in db.scalars(select(CommunityTask).where(CommunityTask.status == 'claimed')):
        if task.claimed_at and utc(task.claimed_at) + timedelta(hours=TASK_CLAIM_TTL_HOURS) < moment:
            task.status = 'open'
            task.claimant_id = None
            task.claimed_at = None
            task.evidence = ''
            task.status_reason = 'Срок выполнения истёк без сдачи результата. Задание снова доступно.'
            count += 1
    for booking in db.scalars(select(Booking).where(Booking.status == 'requested')):
        if utc(booking.scheduled_at) + timedelta(minutes=15) < moment:
            release(db, booking, None, 'Запрос не был принят до начала встречи')
            count += 1
    for booking in db.scalars(select(Booking).where(Booking.status == 'awaiting_confirmation')):
        if booking.completion_requested_at and utc(booking.completion_requested_at) + timedelta(hours=48) < moment:
            booking.status = 'review'
            booking.reason = 'Второе подтверждение не получено в течение 48 часов'
            event(db, booking, None, 'review', booking.reason)
            count += 1
    for booking in db.scalars(select(Booking).where(Booking.status.in_(['confirmed', 'in_progress']))):
        deadline = utc(booking.scheduled_at) + timedelta(minutes=booking.minutes, hours=48)
        if deadline < moment:
            booking.status = 'review'
            booking.reason = 'Срок обмена прошёл; требуется проверить результат и вернуть или перевести резерв'
            event(db, booking, None, 'review', booking.reason)
            count += 1
    db.commit()
    return count
