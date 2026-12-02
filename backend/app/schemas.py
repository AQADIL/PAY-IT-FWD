import re
from datetime import datetime
from typing import Literal
from urllib.parse import urlsplit

from pydantic import BaseModel, ConfigDict, Field, field_validator


class Input(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)


class Credentials(Input):
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=10, max_length=128)

    @field_validator('email')
    @classmethod
    def valid_email(cls, value):
        value = value.lower()
        if not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+', value):
            raise ValueError('Проверьте адрес почты')
        return value


class Registration(Credentials):
    name: str = Field(min_length=2, max_length=100)
    adult_confirmed: Literal[True]


class ProfileInput(Input):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    skills: str | None = Field(default=None, max_length=2000)
    bio: str | None = Field(default=None, max_length=2000)
    city: str | None = Field(default=None, max_length=100)


class QuoteInput(Input):
    minutes: int = Field(ge=15, le=480, multiple_of=15)
    skill: int = Field(ge=0, le=2)
    mental: int = Field(ge=0, le=2)
    physical: int = Field(ge=0, le=2)


class OfferInput(QuoteInput):
    title: str = Field(min_length=4, max_length=160)
    description: str = Field(min_length=20, max_length=5000)
    category: Literal['learning', 'languages', 'creative', 'digital', 'career']
    mode: Literal['online', 'public'] = 'online'
    city: str = Field(default='', max_length=100)
    availability: str = Field(default='', max_length=500)
    evidence_url: str = Field(default='', max_length=1500)
    founder_backed: bool = False

    @field_validator('evidence_url')
    @classmethod
    def safe_url(cls, value):
        if value:
            url = urlsplit(value)
            if url.scheme not in ('http', 'https') or not url.netloc or url.username or url.password:
                raise ValueError('Добавьте обычную ссылку http или https без пароля')
        return value


class BookingInput(Input):
    offer_id: str
    scheduled_at: datetime
    idempotency_key: str = Field(min_length=8, max_length=100)

    @field_validator('scheduled_at')
    @classmethod
    def timezone_required(cls, value):
        if value.tzinfo is None:
            raise ValueError('Укажите время с часовым поясом')
        return value


class ActionInput(Input):
    action: Literal['accept', 'start', 'complete', 'cancel', 'dispute', 'no_show']
    reason: str = Field(default='', max_length=3000)
    idempotency_key: str = Field(min_length=8, max_length=100)


class MessageInput(Input):
    text: str = Field(min_length=1, max_length=4000)


class ReviewInput(MessageInput):
    rating: int = Field(ge=1, le=5)


class ModerationInput(Input):
    approve: bool
    reason: str = Field(min_length=3, max_length=2000)


class ResolutionInput(Input):
    provider_fh: str = Field(pattern=r'^\d{1,6}(\.\d{1,2})?$')
    reason: str = Field(min_length=10, max_length=3000)


class TaskInput(QuoteInput):
    title: str = Field(min_length=4, max_length=160)
    description: str = Field(min_length=20, max_length=5000)


class EvidenceInput(Input):
    evidence: str = Field(min_length=10, max_length=5000)


class BlockInput(Input):
    blocked_id: str


class RestrictionInput(Input):
    suspended: bool
    reason: str = Field(min_length=10, max_length=2000)
