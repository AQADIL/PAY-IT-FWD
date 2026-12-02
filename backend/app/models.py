from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import Boolean, CheckConstraint, DateTime, ForeignKey, Integer, JSON, String, Text, UniqueConstraint, event
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base


def now():
    return datetime.now(timezone.utc)


def uid():
    return str(uuid4())


class StateLock(Base):
    __tablename__ = 'state_lock'
    id: Mapped[int] = mapped_column(primary_key=True)
    version: Mapped[int] = mapped_column(default=0)


class User(Base):
    __tablename__ = 'users'
    __table_args__ = (CheckConstraint('available_units >= 0'), CheckConstraint('held_units >= 0'))
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(Text)
    role: Mapped[str] = mapped_column(String(20), default='member')
    skills: Mapped[str] = mapped_column(Text, default='')
    bio: Mapped[str] = mapped_column(Text, default='')
    city: Mapped[str] = mapped_column(String(100), default='')
    available_units: Mapped[int] = mapped_column(Integer, default=0)
    held_units: Mapped[int] = mapped_column(Integer, default=0)
    suspended: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class LoginSession(Base):
    __tablename__ = 'login_sessions'
    token_hash: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey('users.id'), index=True)
    csrf_token: Mapped[str] = mapped_column(String(80))
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class Offer(Base):
    __tablename__ = 'offers'
    __table_args__ = (CheckConstraint('price_units > 0'), CheckConstraint('pledge_remaining_units >= 0'),)
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    provider_id: Mapped[str] = mapped_column(ForeignKey('users.id'), index=True)
    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str] = mapped_column(Text)
    category: Mapped[str] = mapped_column(String(40), index=True)
    minutes: Mapped[int] = mapped_column(Integer)
    skill: Mapped[int] = mapped_column(Integer)
    mental: Mapped[int] = mapped_column(Integer)
    physical: Mapped[int] = mapped_column(Integer)
    price_units: Mapped[int] = mapped_column(Integer)
    rule_version: Mapped[str] = mapped_column(String(30), default='FH-1')
    status: Mapped[str] = mapped_column(String(20), default='pending', index=True)
    mode: Mapped[str] = mapped_column(String(20), default='online')
    city: Mapped[str] = mapped_column(String(100), default='')
    availability: Mapped[str] = mapped_column(Text, default='')
    evidence_url: Mapped[str] = mapped_column(Text, default='')
    moderation_reason: Mapped[str] = mapped_column(Text, default='')
    reviewed_by: Mapped[str | None] = mapped_column(ForeignKey('users.id'), nullable=True)
    founder_backed: Mapped[bool] = mapped_column(Boolean, default=False)
    pledge_remaining_units: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class Booking(Base):
    __tablename__ = 'bookings'
    __table_args__ = (CheckConstraint('price_units > 0'), CheckConstraint('customer_id != provider_id'),
                     CheckConstraint('settled_units IS NULL OR (settled_units >= 0 AND settled_units <= price_units)'),)
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    offer_id: Mapped[str] = mapped_column(ForeignKey('offers.id'))
    customer_id: Mapped[str] = mapped_column(ForeignKey('users.id'), index=True)
    provider_id: Mapped[str] = mapped_column(ForeignKey('users.id'), index=True)
    title: Mapped[str] = mapped_column(String(160))
    scope: Mapped[str] = mapped_column(Text)
    minutes: Mapped[int] = mapped_column(Integer)
    price_units: Mapped[int] = mapped_column(Integer)
    rule_version: Mapped[str] = mapped_column(String(30))
    status: Mapped[str] = mapped_column(String(30), default='requested', index=True)
    scheduled_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    customer_started: Mapped[bool] = mapped_column(Boolean, default=False)
    provider_started: Mapped[bool] = mapped_column(Boolean, default=False)
    customer_confirmed: Mapped[bool] = mapped_column(Boolean, default=False)
    provider_confirmed: Mapped[bool] = mapped_column(Boolean, default=False)
    completion_requested_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    reason: Mapped[str] = mapped_column(Text, default='')
    settled_units: Mapped[int | None] = mapped_column(Integer, nullable=True)
    settled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    resolved_by: Mapped[str | None] = mapped_column(ForeignKey('users.id'), nullable=True)
    founder_backed: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class LedgerEntry(Base):
    __tablename__ = 'ledger_entries'
    __table_args__ = (UniqueConstraint('operation_id', 'account_id'),)
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    operation_id: Mapped[str] = mapped_column(String(100), index=True)
    account_id: Mapped[str] = mapped_column(String(36), index=True)
    amount_units: Mapped[int] = mapped_column(Integer)
    kind: Mapped[str] = mapped_column(String(30))
    reference_id: Mapped[str] = mapped_column(String(36))
    description: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class BookingEvent(Base):
    __tablename__ = 'booking_events'
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    booking_id: Mapped[str] = mapped_column(ForeignKey('bookings.id'), index=True)
    actor_id: Mapped[str | None] = mapped_column(ForeignKey('users.id'), nullable=True)
    action: Mapped[str] = mapped_column(String(40))
    text: Mapped[str] = mapped_column(Text, default='')
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class Message(Base):
    __tablename__ = 'messages'
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    booking_id: Mapped[str] = mapped_column(ForeignKey('bookings.id'), index=True)
    sender_id: Mapped[str] = mapped_column(ForeignKey('users.id'))
    text: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class Review(Base):
    __tablename__ = 'reviews'
    __table_args__ = (UniqueConstraint('booking_id', 'author_id'), CheckConstraint('rating BETWEEN 1 AND 5'))
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    booking_id: Mapped[str] = mapped_column(ForeignKey('bookings.id'))
    author_id: Mapped[str] = mapped_column(ForeignKey('users.id'))
    subject_id: Mapped[str] = mapped_column(ForeignKey('users.id'), index=True)
    rating: Mapped[int] = mapped_column(Integer)
    text: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class Operation(Base):
    __tablename__ = 'operations'
    __table_args__ = (UniqueConstraint('actor_id', 'key'),)
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    actor_id: Mapped[str] = mapped_column(ForeignKey('users.id'))
    key: Mapped[str] = mapped_column(String(100))
    fingerprint: Mapped[str] = mapped_column(String(64))
    resource_id: Mapped[str] = mapped_column(String(36))


class Fund(Base):
    __tablename__ = 'fund'
    __table_args__ = (CheckConstraint('reserved_units >= 0'), CheckConstraint('balance_units <= 0'),)
    id: Mapped[int] = mapped_column(primary_key=True)
    balance_units: Mapped[int] = mapped_column(Integer, default=0)
    reserved_units: Mapped[int] = mapped_column(Integer, default=0)


class CommunityTask(Base):
    __tablename__ = 'community_tasks'
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    creator_id: Mapped[str] = mapped_column(ForeignKey('users.id'))
    claimant_id: Mapped[str | None] = mapped_column(ForeignKey('users.id'), nullable=True, index=True)
    claimed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str] = mapped_column(Text)
    minutes: Mapped[int] = mapped_column(Integer)
    skill: Mapped[int] = mapped_column(Integer)
    mental: Mapped[int] = mapped_column(Integer)
    physical: Mapped[int] = mapped_column(Integer)
    price_units: Mapped[int] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(25), default='open', index=True)
    evidence: Mapped[str] = mapped_column(Text, default='')
    status_reason: Mapped[str] = mapped_column(Text, default='')
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class TaskApproval(Base):
    __tablename__ = 'task_approvals'
    __table_args__ = (UniqueConstraint('task_id', 'founder_id'),)
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    task_id: Mapped[str] = mapped_column(ForeignKey('community_tasks.id'))
    founder_id: Mapped[str] = mapped_column(ForeignKey('users.id'))


class AgentPlan(Base):
    __tablename__ = 'agent_plans'
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    user_id: Mapped[str] = mapped_column(ForeignKey('users.id'), index=True)
    goal: Mapped[str] = mapped_column(Text)
    payload: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class Block(Base):
    __tablename__ = 'blocks'
    __table_args__ = (UniqueConstraint('user_id', 'blocked_id'),)
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    user_id: Mapped[str] = mapped_column(ForeignKey('users.id'))
    blocked_id: Mapped[str] = mapped_column(ForeignKey('users.id'))


class ModerationLog(Base):
    __tablename__ = 'moderation_log'
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    actor_id: Mapped[str] = mapped_column(ForeignKey('users.id'))
    subject_id: Mapped[str] = mapped_column(ForeignKey('users.id'))
    action: Mapped[str] = mapped_column(String(40))
    reason: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class Appeal(Base):
    __tablename__ = 'appeals'
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uid)
    booking_id: Mapped[str] = mapped_column(ForeignKey('bookings.id'), unique=True)
    requester_id: Mapped[str] = mapped_column(ForeignKey('users.id'))
    reason: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), default='pending')
    reviewed_by: Mapped[str | None] = mapped_column(ForeignKey('users.id'), nullable=True)
    resolution_reason: Mapped[str] = mapped_column(Text, default='')
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


@event.listens_for(LedgerEntry, 'before_update')
@event.listens_for(LedgerEntry, 'before_delete')
def reject_ledger_mutation(mapper, connection, target):
    raise ValueError('Posted ledger entries are immutable')
