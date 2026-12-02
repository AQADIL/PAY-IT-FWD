import hashlib
import hmac
import os
import secrets
import threading
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, Request, Response
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from .db import get_db
from .models import LoginSession, User, now

COOKIE_NAME = 'payitfwd_session'
SESSION_SECONDS = 60 * 60 * 24 * 7
_attempts = defaultdict(deque)
_attempt_lock = threading.Lock()


def utc(value: datetime) -> datetime:
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc)


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    key = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=16384, r=8, p=1, dklen=32)
    return f'scrypt${salt}${key.hex()}'


def verify_password(password: str, stored: str) -> bool:
    try:
        algorithm, salt, expected = stored.split('$')
        if algorithm != 'scrypt':
            return False
        actual = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=16384, r=8, p=1, dklen=32)
        return hmac.compare_digest(actual.hex(), expected)
    except (ValueError, TypeError):
        return False


def rate_limit(request: Request):
    address = request.client.host if request.client else 'unknown'
    moment = time.monotonic()
    with _attempt_lock:
        attempts = _attempts[address]
        while attempts and attempts[0] < moment - 60:
            attempts.popleft()
        if len(attempts) >= 15:
            raise HTTPException(429, 'Слишком много попыток. Подождите минуту.')
        attempts.append(moment)
        if len(_attempts) > 10000:
            for key in list(_attempts):
                if not _attempts[key] or _attempts[key][-1] < moment - 60:
                    del _attempts[key]


def create_session(db: Session, user: User, response: Response):
    db.execute(delete(LoginSession).where(LoginSession.expires_at <= now()))
    sessions = list(db.scalars(select(LoginSession).where(LoginSession.user_id == user.id)
                              .order_by(LoginSession.expires_at.desc())))
    for expired in sessions[4:]:
        db.delete(expired)
    token = secrets.token_urlsafe(48)
    csrf = secrets.token_urlsafe(32)
    db.add(LoginSession(token_hash=hashlib.sha256(token.encode()).hexdigest(), user_id=user.id,
                        csrf_token=csrf, expires_at=now() + timedelta(seconds=SESSION_SECONDS)))
    secure = os.environ.get('COOKIE_SECURE', 'false').lower() == 'true'
    response.set_cookie(COOKIE_NAME, token, max_age=SESSION_SECONDS, httponly=True, secure=secure, samesite='lax')
    response.set_cookie('csrf_token', csrf, max_age=SESSION_SECONDS, httponly=False, secure=secure, samesite='lax')


def current_user(request: Request, db: Session = Depends(get_db)) -> User:
    token = request.cookies.get(COOKIE_NAME, '')
    session = db.get(LoginSession, hashlib.sha256(token.encode()).hexdigest()) if token else None
    if not session or utc(session.expires_at) <= now():
        raise HTTPException(401, 'Войдите в аккаунт')
    if request.method not in ('GET', 'HEAD', 'OPTIONS'):
        header = request.headers.get('X-CSRF-Token', '')
        cookie = request.cookies.get('csrf_token', '')
        if not header or not hmac.compare_digest(header, session.csrf_token) or not hmac.compare_digest(cookie, header):
            raise HTTPException(403, 'Сессия изменилась. Обновите страницу и повторите действие.')
    user = db.get(User, session.user_id)
    if user is None:
        raise HTTPException(401, 'Войдите в аккаунт')
    return user


def moderator(user: User = Depends(current_user)) -> User:
    if user.role not in ('moderator', 'founder') or user.suspended:
        raise HTTPException(403, 'Нужны права модератора')
    return user


def founder(user: User = Depends(current_user)) -> User:
    if user.role != 'founder' or user.suspended:
        raise HTTPException(403, 'Нужны права основателя')
    return user
