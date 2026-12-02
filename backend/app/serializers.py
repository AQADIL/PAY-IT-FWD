from datetime import timedelta

from sqlalchemy import func, or_, select
from sqlalchemy.orm import aliased

from .auth import utc
from .localization import t
from .models import BookingEvent, User, Offer, Review, TaskApproval, now
from .pricing import fh, offer_price_units
from .services import TASK_CLAIM_TTL_HOURS


def iso(value):
    return utc(value).isoformat() if value else None


def user_data(user):
    return {key: getattr(user, key) for key in ('id', 'name', 'email', 'role', 'skills', 'bio', 'city', 'suspended')} | {
        'available_fh': fh(user.available_units), 'held_fh': fh(user.held_units)}


def offer_data(offer, db):
    provider = db.get(User, offer.provider_id)
    result = {key: getattr(offer, key) for key in ('id', 'title', 'description', 'category', 'provider_id',
              'minutes', 'skill', 'mental', 'physical', 'status', 'mode', 'city', 'availability', 'evidence_url',
              'rule_version', 'moderation_reason', 'founder_backed')}
    other_review = aliased(Review)
    paired = select(other_review.id).where(other_review.booking_id == Review.booking_id,
                                           other_review.author_id != Review.author_id).exists()
    rating, count = db.execute(select(func.avg(Review.rating), func.count(Review.id))
        .where(Review.subject_id == provider.id, or_(paired, Review.created_at <= now() - timedelta(days=14)))).one()
    return result | {'provider_name': provider.name, 'price_fh': fh(offer_price_units(offer)),
                     'base_price_fh': fh(offer.price_units), 'pledge_remaining_fh': fh(offer.pledge_remaining_units),
                     'rating': round(float(rating), 1) if rating is not None else None, 'review_count': count,
                     'created_at': iso(offer.created_at)}


def booking_data(booking, db):
    customer = db.get(User, booking.customer_id)
    provider = db.get(User, booking.provider_id)
    reason = booking.reason
    if reason and booking.status in ('review', 'cancelled') and booking.resolved_by is None and db.scalar(select(BookingEvent.id).where(BookingEvent.booking_id == booking.id,
            BookingEvent.actor_id.is_(None), BookingEvent.text == reason).limit(1)):
        reason = t(reason)
    return {key: getattr(booking, key) for key in ('id', 'offer_id', 'title', 'scope', 'minutes', 'customer_id',
           'provider_id', 'status', 'reason', 'customer_confirmed', 'provider_confirmed', 'customer_started',
           'provider_started', 'rule_version', 'founder_backed')} | {
        'customer_name': customer.name, 'provider_name': provider.name, 'price_fh': fh(booking.price_units), 'reason': reason,
        'scheduled_at': iso(booking.scheduled_at), 'created_at': iso(booking.created_at),
        'settled_fh': fh(booking.settled_units) if booking.settled_units is not None else None,
        'settled_at': iso(booking.settled_at), 'resolved_by': booking.resolved_by}


def task_data(task, db):
    approvals = list(db.scalars(select(TaskApproval.founder_id).where(TaskApproval.task_id == task.id)))
    return {key: getattr(task, key) for key in ('id', 'title', 'description', 'minutes', 'skill', 'mental',
             'physical', 'status', 'claimant_id', 'creator_id', 'evidence', 'status_reason')} | {
        'price_fh': fh(task.price_units), 'approvals': approvals, 'approval_count': len(approvals),
        'status_reason': t(task.status_reason),
        'due_at': iso(utc(task.claimed_at) + timedelta(hours=TASK_CLAIM_TTL_HOURS)) if task.claimed_at else None,
        'created_at': iso(task.created_at)}
