import hashlib
import os
from contextlib import asynccontextmanager
from datetime import timedelta
from decimal import Decimal

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import and_, func, or_, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session
from starlette.exceptions import HTTPException as StarletteHTTPException

from . import schemas as S
from .auth import COOKIE_NAME, create_session, current_user, founder, hash_password, moderator, rate_limit, utc, verify_password
from .db import get_db, initialize
from .localization import SUPPORTED_LANGUAGES, current_language, event_text, negotiate_language, t, validation_message
from .models import Appeal, Block, Booking, BookingEvent, CommunityTask, Fund, LedgerEntry, LoginSession, Message, ModerationLog, Offer, Review, TaskApproval, User, now
from .pricing import CATEGORIES, RULE_VERSION, fh, offer_price_units, price_units, quote
from .serializers import booking_data, iso, offer_data, task_data, user_data
from .services import ACTIVE_STATUSES, FUND_LIMIT_UNITS, TASK_CLAIM_TTL_HOURS, active, backing_units, event, journal, lock_state, previous_operation, record_operation, release, settle


@asynccontextmanager
async def lifespan(app):
    initialize()
    yield


app = FastAPI(title='PAY IT FWD API', version='1.0.0', lifespan=lifespan)
configured_origins = [value.strip().rstrip('/') for value in os.environ.get('ALLOWED_ORIGINS', '').split(',') if value.strip()]
if configured_origins:
    app.add_middleware(CORSMiddleware, allow_origins=configured_origins, allow_credentials=True,
                       allow_methods=['GET', 'POST', 'PATCH', 'DELETE'], allow_headers=['Content-Type', 'X-CSRF-Token', 'Accept-Language'])


@app.middleware('http')
async def request_security(request: Request, call_next):
    if request.method not in ('GET', 'HEAD', 'OPTIONS'):
        origin = request.headers.get('origin')
        forwarded_proto = request.headers.get('x-forwarded-proto')
        own_origin = f'{forwarded_proto or request.url.scheme}://{request.headers.get("host", request.url.netloc)}'
        if origin and origin.rstrip('/') not in [*configured_origins, own_origin]:
            return JSONResponse({'detail': t('Источник запроса не разрешён')}, status_code=403)
        length = request.headers.get('content-length')
        if length and (not length.isdigit() or int(length) > 131072):
            return JSONResponse({'detail': t('Запрос слишком большой')}, status_code=413)
    response = await call_next(request)
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['Referrer-Policy'] = 'same-origin'
    response.headers['Cache-Control'] = 'no-store'
    return response


@app.middleware('http')
async def request_language(request: Request, call_next):
    language = negotiate_language(request.headers.get('Accept-Language'))
    request.state.language = language
    token = current_language.set(language)
    try:
        response = await call_next(request)
        response.headers['Content-Language'] = language
        vary = [part.strip() for part in response.headers.get('Vary', '').split(',') if part.strip()]
        if 'accept-language' not in {part.lower() for part in vary}:
            vary.append('Accept-Language')
        response.headers['Vary'] = ', '.join(vary)
        return response
    finally:
        current_language.reset(token)


@app.exception_handler(StarletteHTTPException)
async def localized_http_error(request, error):
    detail = t(error.detail) if isinstance(error.detail, str) else t('Неверный формат запроса')
    return JSONResponse({'detail': detail}, status_code=error.status_code, headers=error.headers)


@app.exception_handler(RequestValidationError)
async def invalid_input(request, error):
    return JSONResponse({'detail': validation_message(error.errors()[0])}, status_code=422)


@app.exception_handler(IntegrityError)
async def integrity_error(request, error):
    return JSONResponse({'detail': t('Действие конфликтует с текущими данными. Обновите страницу.')}, status_code=409)


@app.exception_handler(SQLAlchemyError)
async def database_error(request, error):
    return JSONResponse({'detail': t('База данных временно недоступна. Повторите действие.')}, status_code=503)


@app.get('/api/health')
def health(db: Session = Depends(get_db)):
    db.execute(select(1))
    return {'status': 'ok', 'ai_configured': bool(os.environ.get('ANTHROPIC_API_KEY') and os.environ.get('ANTHROPIC_MODEL'))}


@app.get('/api/config')
def config():
    return {'demo_enabled': os.environ.get('DEMO_SEED', 'false').lower() == 'true',
            'categories': [{'id': category['id'], 'label': t(category['label'])} for category in CATEGORIES],
            'language': current_language.get(), 'supported_languages': list(SUPPORTED_LANGUAGES),
            'community_name': os.environ.get('COMMUNITY_NAME', 'PAY IT FWD'),
            'fund_limit_fh': fh(FUND_LIMIT_UNITS), 'quote_rule_version': RULE_VERSION,
            'task_claim_ttl_hours': TASK_CLAIM_TTL_HOURS,
            'pricing_provisional': True, 'minimum_age': 18, 'allowed_modes': ['online', 'public']}


@app.post('/api/auth/register', status_code=201)
def register(payload: S.Registration, request: Request, response: Response, db: Session = Depends(get_db)):
    rate_limit(request)
    lock_state(db)
    if db.scalar(select(User).where(User.email == payload.email)):
        raise HTTPException(409, 'Этот адрес уже зарегистрирован')
    user = User(name=payload.name, email=payload.email, password_hash=hash_password(payload.password))
    db.add(user)
    db.flush()
    create_session(db, user, response)
    db.commit()
    return user_data(user)


@app.post('/api/auth/login')
def login(payload: S.Credentials, request: Request, response: Response, db: Session = Depends(get_db)):
    rate_limit(request)
    user = db.scalar(select(User).where(User.email == payload.email))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(401, 'Почта или пароль не совпадают')
    create_session(db, user, response)
    db.commit()
    return user_data(user)


@app.get('/api/auth/me')
def me(user: User = Depends(current_user)):
    return user_data(user)


@app.post('/api/auth/logout')
def logout(request: Request, response: Response, user: User = Depends(current_user), db: Session = Depends(get_db)):
    token = request.cookies.get(COOKIE_NAME, '')
    session = db.get(LoginSession, hashlib.sha256(token.encode()).hexdigest())
    if session:
        db.delete(session)
    db.commit()
    response.delete_cookie(COOKIE_NAME)
    response.delete_cookie('csrf_token')
    return {'ok': True}


@app.patch('/api/profile')
def profile(payload: S.ProfileInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lock_state(db)
    for key, value in payload.model_dump(exclude_none=True).items():
        setattr(user, key, value)
    db.commit()
    return user_data(user)


@app.get('/api/offers')
def offers(q: str = '', category: str = '', user: User = Depends(current_user), db: Session = Depends(get_db)):
    stmt = select(Offer).join(User, Offer.provider_id == User.id).where(
        or_(Offer.status == 'approved', Offer.provider_id == user.id), User.suspended.is_(False),
        or_(Offer.founder_backed.is_(False), Offer.pledge_remaining_units > 0, Offer.provider_id == user.id))
    if q:
        safe = q[:100].replace('%', '\\%').replace('_', '\\_')
        stmt = stmt.where(or_(Offer.title.ilike(f'%{safe}%', escape='\\'), Offer.description.ilike(f'%{safe}%', escape='\\')))
    if category:
        stmt = stmt.where(Offer.category == category)
    blocked = db.scalars(select(Block.blocked_id).where(Block.user_id == user.id)).all()
    blockers = db.scalars(select(Block.user_id).where(Block.blocked_id == user.id)).all()
    stmt = stmt.where(Offer.provider_id.not_in(blocked + blockers)).order_by(Offer.created_at.desc()).limit(200)
    return [offer_data(offer, db) for offer in db.scalars(stmt)]


@app.post('/api/offers', status_code=201)
def create_offer(payload: S.OfferInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lock_state(db)
    active(user)
    if payload.founder_backed and user.role != 'founder':
        raise HTTPException(403, 'Услуги фонда добавляет основатель')
    if payload.mode == 'public' and not payload.city:
        raise HTTPException(422, 'Укажите город для встречи в общественном месте')
    offer = Offer(provider_id=user.id, price_units=price_units(payload.minutes, payload.skill, payload.mental, payload.physical),
                  rule_version=RULE_VERSION, **payload.model_dump())
    offer.pledge_remaining_units = offer.price_units if offer.founder_backed else 0
    db.add(offer)
    db.commit()
    return offer_data(offer, db)


@app.post('/api/quotes/preview')
def preview(payload: S.QuoteInput):
    return quote(**payload.model_dump())


def get_booking(db, booking_id, user, allow_moderator=False):
    booking = db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(404, 'Обмен не найден')
    participant = user.id in (booking.customer_id, booking.provider_id)
    if not participant and not (allow_moderator and user.role in ('moderator', 'founder')):
        raise HTTPException(403, 'Этот обмен доступен только участникам')
    return booking


@app.get('/api/bookings')
def bookings(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Booking).where(or_(Booking.customer_id == user.id, Booking.provider_id == user.id))
                      .order_by(Booking.created_at.desc()).limit(200))
    return [booking_data(row, db) for row in rows]


@app.post('/api/bookings', status_code=201)
def create_booking(payload: S.BookingInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lock_state(db)
    active(user)
    body = {'operation': 'book', **payload.model_dump(mode='json')}
    previous = previous_operation(db, user.id, payload.idempotency_key, body)
    if previous:
        return booking_data(db.get(Booking, previous), db)
    offer = db.get(Offer, payload.offer_id)
    if not offer or offer.status != 'approved':
        raise HTTPException(404, 'Предложение недоступно')
    provider = db.get(User, offer.provider_id)
    active(provider)
    if provider.id == user.id:
        raise HTTPException(422, 'Выберите предложение другого участника')
    block = db.scalar(select(Block).where(or_(and_(Block.user_id == user.id, Block.blocked_id == provider.id),
                                               and_(Block.user_id == provider.id, Block.blocked_id == user.id))))
    if block:
        raise HTTPException(403, 'Обмен между этими аккаунтами ограничен')
    scheduled = utc(payload.scheduled_at)
    if scheduled <= now():
        raise HTTPException(422, 'Выберите время в будущем')
    if scheduled > now() + timedelta(days=180):
        raise HTTPException(422, 'Выберите дату в ближайшие 180 дней')
    cost = offer_price_units(offer)
    if cost <= 0:
        raise HTTPException(409, 'Обязательство фонда по этому предложению уже выполнено')
    if offer.founder_backed and db.scalar(select(Booking.id).where(Booking.offer_id == offer.id, Booking.status.in_(ACTIVE_STATUSES))):
        raise HTTPException(409, 'Этот вклад основателя уже зарезервирован другим участником')
    if user.available_units < cost:
        raise HTTPException(409, 'Недостаточно доступных FH. Сначала выполните задание сообщества.')
    provider_bookings = list(db.scalars(select(Booking).where(Booking.provider_id == provider.id, Booking.status.in_(ACTIVE_STATUSES))))
    completed = db.scalar(select(func.count(Booking.id)).where(Booking.provider_id == provider.id, Booking.status == 'completed'))
    if not completed and provider_bookings:
        raise HTTPException(409, 'Новый исполнитель завершает свой первый обмен')
    end = scheduled + timedelta(minutes=offer.minutes)
    for other in db.scalars(select(Booking).where(Booking.status.in_(ACTIVE_STATUSES),
                           or_(Booking.provider_id.in_([user.id, provider.id]), Booking.customer_id.in_([user.id, provider.id])))):
        other_start = utc(other.scheduled_at)
        if scheduled < other_start + timedelta(minutes=other.minutes) and other_start < end:
            raise HTTPException(409, 'Это время пересекается с другим обменом участника')
    user.available_units -= cost
    user.held_units += cost
    booking = Booking(offer_id=offer.id, customer_id=user.id, provider_id=provider.id, title=offer.title,
                      scope=offer.description, minutes=offer.minutes, price_units=cost,
                      rule_version=offer.rule_version, scheduled_at=scheduled, founder_backed=offer.founder_backed)
    db.add(booking)
    db.flush()
    journal(db, user.id, 0, 'hold', booking.id, offer.title, f'hold:{booking.id}')
    event(db, booking, user.id, 'requested', 'Стоимость зарезервирована до решения по обмену')
    record_operation(db, user.id, payload.idempotency_key, body, booking.id)
    db.commit()
    return booking_data(booking, db)


@app.get('/api/bookings/{booking_id}')
def booking_detail(booking_id: str, user: User = Depends(current_user), db: Session = Depends(get_db)):
    booking = get_booking(db, booking_id, user, allow_moderator=True)
    messages = [{'id': m.id, 'sender_id': m.sender_id, 'sender_name': db.get(User, m.sender_id).name,
                 'text': m.text, 'created_at': iso(m.created_at)} for m in db.scalars(
                     select(Message).where(Message.booking_id == booking.id).order_by(Message.created_at))]
    events = [{'id': e.id, 'actor_id': e.actor_id, 'action': e.action, 'text': event_text(e.action, e.text, e.actor_id), 'created_at': iso(e.created_at)}
              for e in db.scalars(select(BookingEvent).where(BookingEvent.booking_id == booking.id).order_by(BookingEvent.created_at))
              if e.action != 'evidence' or e.actor_id == user.id
              or (user.role in ('moderator', 'founder') and user.id not in (booking.customer_id, booking.provider_id))]
    review_rows = list(db.scalars(select(Review).where(Review.booking_id == booking.id)))
    own_review = any(r.author_id == user.id for r in review_rows)
    reviews = [{'id': r.id, 'author_id': r.author_id, 'rating': r.rating, 'text': r.text}
               for r in review_rows if r.author_id == user.id or own_review or len(review_rows) == 2
               or utc(r.created_at) <= now() - timedelta(days=14)]
    appeals = [{'id': a.id, 'requester_id': a.requester_id, 'reason': a.reason, 'status': a.status,
                'resolution_reason': a.resolution_reason} for a in db.scalars(select(Appeal).where(Appeal.booking_id == booking.id))]
    return booking_data(booking, db) | {'messages': messages, 'events': events, 'reviews': reviews, 'appeals': appeals}


@app.post('/api/bookings/{booking_id}/action')
def booking_action(booking_id: str, payload: S.ActionInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lock_state(db)
    booking = get_booking(db, booking_id, user)
    body = {'booking_id': booking_id, **payload.model_dump()}
    if previous_operation(db, user.id, payload.idempotency_key, body):
        return booking_data(booking, db)
    action = payload.action
    is_customer = user.id == booking.customer_id
    if booking.status in ('completed', 'resolved', 'cancelled'):
        raise HTTPException(409, 'Обмен уже закрыт')
    if action == 'accept':
        active(user)
        if is_customer or booking.status != 'requested':
            raise HTTPException(409, 'Принять запрос может исполнитель до начала обмена')
        if utc(booking.scheduled_at) + timedelta(minutes=15) < now():
            raise HTTPException(409, 'Время запроса истекло. Согласуйте новую встречу.')
        booking.status = 'confirmed'
        event(db, booking, user.id, action)
    elif action == 'start':
        active(user)
        if booking.status != 'confirmed':
            raise HTTPException(409, 'Сначала дождитесь принятия запроса')
        if utc(booking.scheduled_at) - timedelta(minutes=15) > now():
            raise HTTPException(409, 'Начало можно подтвердить за 15 минут до встречи')
        if is_customer:
            booking.customer_started = True
        else:
            booking.provider_started = True
        if booking.customer_started and booking.provider_started:
            booking.status = 'in_progress'
        event(db, booking, user.id, action, 'Участник подтвердил начало')
    elif action == 'complete':
        if booking.status not in ('in_progress', 'awaiting_confirmation'):
            raise HTTPException(409, 'Оба участника должны подтвердить начало обмена')
        if is_customer:
            booking.customer_confirmed = True
        else:
            booking.provider_confirmed = True
        if not booking.completion_requested_at:
            booking.completion_requested_at = now()
        if booking.customer_confirmed and booking.provider_confirmed:
            settle(db, booking, booking.price_units, user.id)
        else:
            booking.status = 'awaiting_confirmation'
            event(db, booking, user.id, action, 'Ожидается подтверждение второго участника')
    elif action == 'cancel':
        if booking.status in ('disputed', 'review'):
            raise HTTPException(409, 'Обмен уже передан на независимое рассмотрение')
        if booking.status in ('requested', 'confirmed') and not (booking.customer_started or booking.provider_started):
            release(db, booking, user.id, payload.reason or t('Отмена до начала работы'))
        else:
            if len(payload.reason) < 10:
                raise HTTPException(422, 'Опишите обстоятельства отмены, минимум 10 символов')
            booking.status = 'disputed'
            booking.reason = payload.reason
            event(db, booking, user.id, 'disputed', payload.reason)
    elif action in ('dispute', 'no_show'):
        if booking.status in ('disputed', 'review'):
            raise HTTPException(409, 'Обмен уже передан на независимое рассмотрение')
        if len(payload.reason) < 10:
            raise HTTPException(422, 'Опишите ситуацию, минимум 10 символов')
        if action == 'no_show':
            if now() < utc(booking.scheduled_at) + timedelta(minutes=15):
                raise HTTPException(409, 'Сообщить о неявке можно через 15 минут после назначенного времени')
            if booking.status not in ('requested', 'confirmed'):
                raise HTTPException(409, 'Для начавшегося обмена откройте спор')
        booking.status = 'disputed'
        booking.reason = payload.reason
        event(db, booking, user.id, action, payload.reason)
    record_operation(db, user.id, payload.idempotency_key, body, booking.id)
    db.commit()
    return booking_data(booking, db)


@app.post('/api/bookings/{booking_id}/messages', status_code=201)
def send_message(booking_id: str, payload: S.MessageInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lock_state(db)
    booking = get_booking(db, booking_id, user, allow_moderator=True)
    if user.id in (booking.customer_id, booking.provider_id):
        other = booking.provider_id if user.id == booking.customer_id else booking.customer_id
        blocked = db.scalar(select(Block).where(or_(and_(Block.user_id == user.id, Block.blocked_id == other),
                                                   and_(Block.user_id == other, Block.blocked_id == user.id))))
        if blocked:
            raise HTTPException(403, 'Переписка с этим участником заблокирована. Доказательства можно передать модератору.')
    message = Message(booking_id=booking.id, sender_id=user.id, text=payload.text)
    db.add(message)
    db.commit()
    return {'id': message.id, 'sender_id': user.id, 'sender_name': user.name, 'text': message.text, 'created_at': iso(message.created_at)}


@app.post('/api/bookings/{booking_id}/evidence', status_code=201)
def case_evidence(booking_id: str, payload: S.MessageInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lock_state(db)
    booking = get_booking(db, booking_id, user)
    if booking.status not in ('disputed', 'review'):
        raise HTTPException(409, 'Доказательства принимает модератор открытого спора')
    event(db, booking, user.id, 'evidence', payload.text)
    db.commit()
    return {'ok': True}


@app.post('/api/bookings/{booking_id}/review', status_code=201)
def review(booking_id: str, payload: S.ReviewInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lock_state(db)
    booking = get_booking(db, booking_id, user)
    if booking.status not in ('completed', 'resolved'):
        raise HTTPException(409, 'Отзыв доступен после завершённого обмена')
    if db.scalar(select(Review).where(Review.booking_id == booking.id, Review.author_id == user.id)):
        raise HTTPException(409, 'Вы уже оставили отзыв')
    subject = booking.provider_id if user.id == booking.customer_id else booking.customer_id
    row = Review(booking_id=booking.id, author_id=user.id, subject_id=subject, **payload.model_dump())
    db.add(row)
    db.commit()
    return {'id': row.id, 'rating': row.rating, 'text': row.text}


@app.post('/api/bookings/{booking_id}/appeal', status_code=201)
def appeal_booking(booking_id: str, payload: S.MessageInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lock_state(db)
    booking = get_booking(db, booking_id, user)
    if booking.status not in ('completed', 'resolved') or not booking.settled_at:
        raise HTTPException(409, 'Апелляция доступна после решения по обмену')
    if utc(booking.settled_at) + timedelta(days=7) < now():
        raise HTTPException(409, 'Семидневный срок апелляции истёк')
    if len(payload.text) < 10:
        raise HTTPException(422, 'Опишите основание апелляции, минимум 10 символов')
    if db.scalar(select(Appeal).where(Appeal.booking_id == booking.id)):
        raise HTTPException(409, 'Апелляция по этому обмену уже зарегистрирована')
    appeal = Appeal(booking_id=booking.id, requester_id=user.id, reason=payload.text)
    db.add(appeal)
    event(db, booking, user.id, 'appeal', payload.text)
    db.commit()
    return {'id': appeal.id, 'status': appeal.status, 'reason': appeal.reason}


@app.get('/api/wallet')
def wallet(user: User = Depends(current_user), db: Session = Depends(get_db)):
    entries = [{'id': e.id, 'amount_fh': fh(e.amount_units), 'kind': e.kind, 'reference_id': e.reference_id,
                'description': e.description, 'created_at': iso(e.created_at)} for e in db.scalars(
                    select(LedgerEntry).where(LedgerEntry.account_id == user.id).order_by(LedgerEntry.created_at.desc()).limit(300))]
    return {'available_fh': fh(user.available_units), 'held_fh': fh(user.held_units), 'entries': entries}


@app.get('/api/community/tasks')
def tasks(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(CommunityTask).where(or_(CommunityTask.status == 'open', CommunityTask.claimant_id == user.id))
                     .order_by(CommunityTask.created_at.desc()).limit(200))
    return [task_data(row, db) for row in rows]


@app.post('/api/community/tasks/{task_id}/claim')
def claim_task(task_id: str, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lock_state(db)
    active(user)
    task = db.get(CommunityTask, task_id)
    if not task:
        raise HTTPException(404, 'Задание не найдено')
    if task.claimant_id == user.id and task.status in ('claimed', 'submitted'):
        return task_data(task, db)
    if task.status != 'open' or task.creator_id == user.id:
        raise HTTPException(409, 'Задание недоступно для принятия')
    if db.scalar(select(CommunityTask).where(CommunityTask.claimant_id == user.id, CommunityTask.status.in_(['claimed', 'submitted']))):
        raise HTTPException(409, 'Сначала завершите текущее задание сообщества')
    task.claimant_id = user.id
    task.claimed_at = now()
    task.status = 'claimed'
    task.status_reason = ''
    db.commit()
    return task_data(task, db)


@app.post('/api/community/tasks/{task_id}/submit')
def submit_task(task_id: str, payload: S.EvidenceInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lock_state(db)
    task = db.get(CommunityTask, task_id)
    if not task or task.claimant_id != user.id:
        raise HTTPException(404, 'Ваше задание не найдено')
    if task.status != 'claimed':
        raise HTTPException(409, 'Результат уже передан на проверку')
    task.evidence = payload.evidence
    task.status = 'submitted'
    db.commit()
    return task_data(task, db)


@app.post('/api/community/tasks/{task_id}/cancel')
def cancel_task(task_id: str, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lock_state(db)
    task = db.get(CommunityTask, task_id)
    if not task or task.claimant_id != user.id:
        raise HTTPException(404, 'Ваше задание не найдено')
    if task.status != 'claimed':
        raise HTTPException(409, 'После сдачи результат рассматривают основатели')
    task.claimant_id = None
    task.claimed_at = None
    task.status = 'open'
    task.evidence = ''
    task.status_reason = 'Исполнитель вернул задание в сообщество'
    db.commit()
    return task_data(task, db)


@app.get('/api/moderation')
def moderation_queue(user: User = Depends(moderator), db: Session = Depends(get_db)):
    fund = db.get(Fund, 1)
    return {'offers': [offer_data(x, db) for x in db.scalars(select(Offer).where(Offer.status == 'pending'))],
            'disputes': [booking_data(x, db) for x in db.scalars(select(Booking).where(Booking.status.in_(['disputed', 'review'])))],
            'appeals': [{'id': a.id, 'booking_id': a.booking_id, 'requester_id': a.requester_id, 'reason': a.reason,
                         'booking': booking_data(db.get(Booking, a.booking_id), db)}
                        for a in db.scalars(select(Appeal).where(Appeal.status == 'pending'))],
            'tasks': [task_data(x, db) for x in db.scalars(select(CommunityTask).order_by(CommunityTask.created_at.desc()).limit(200))],
            'fund': {'debt_fh': fh(max(0, -fund.balance_units)), 'reserved_fh': fh(fund.reserved_units),
                     'limit_fh': fh(FUND_LIMIT_UNITS), 'backing_fh': fh(backing_units(db)),
                     'available_fh': fh(max(0, min(FUND_LIMIT_UNITS, backing_units(db)) + fund.balance_units - fund.reserved_units))}}


@app.post('/api/moderation/offers/{offer_id}')
def moderate_offer(offer_id: str, payload: S.ModerationInput, user: User = Depends(moderator), db: Session = Depends(get_db)):
    lock_state(db)
    offer = db.get(Offer, offer_id)
    if not offer:
        raise HTTPException(404, 'Предложение не найдено')
    if offer.provider_id == user.id:
        raise HTTPException(403, 'Своё предложение должен проверить другой модератор')
    if offer.status != 'pending':
        raise HTTPException(409, 'Предложение уже рассмотрено')
    if payload.approve and offer.skill == 2 and not offer.evidence_url:
        raise HTTPException(422, 'Для продвинутого навыка нужен пример работы')
    offer.status = 'approved' if payload.approve else 'rejected'
    offer.moderation_reason = payload.reason
    offer.reviewed_by = user.id
    db.commit()
    return offer_data(offer, db)


@app.post('/api/moderation/bookings/{booking_id}')
def resolve_booking(booking_id: str, payload: S.ResolutionInput, user: User = Depends(moderator), db: Session = Depends(get_db)):
    lock_state(db)
    booking = get_booking(db, booking_id, user, allow_moderator=True)
    if user.id in (booking.customer_id, booking.provider_id):
        raise HTTPException(403, 'Спор рассматривает независимый модератор')
    if booking.status not in ('disputed', 'review'):
        raise HTTPException(409, 'Этот обмен не ожидает решения')
    settle(db, booking, int(Decimal(payload.provider_fh) * 100), user.id, payload.reason)
    db.commit()
    return booking_data(booking, db)


@app.post('/api/moderation/tasks', status_code=201)
def create_task(payload: S.TaskInput, user: User = Depends(founder), db: Session = Depends(get_db)):
    lock_state(db)
    fund = db.get(Fund, 1)
    units = price_units(payload.minutes, payload.skill, payload.mental, payload.physical)
    if fund.reserved_units + units - fund.balance_units > min(FUND_LIMIT_UNITS, backing_units(db)):
        raise HTTPException(409, 'Недостаточно обеспечения. Сначала добавьте вклад основателя и получите независимое одобрение.')
    task = CommunityTask(creator_id=user.id, price_units=units, **payload.model_dump())
    fund.reserved_units += units
    db.add(task)
    db.commit()
    return task_data(task, db)


@app.post('/api/moderation/appeals/{appeal_id}')
def resolve_appeal(appeal_id: str, payload: S.ResolutionInput, user: User = Depends(moderator), db: Session = Depends(get_db)):
    lock_state(db)
    appeal = db.get(Appeal, appeal_id)
    if not appeal or appeal.status != 'pending':
        raise HTTPException(409, 'Апелляция не ожидает решения')
    booking = db.get(Booking, appeal.booking_id)
    if user.id in (booking.customer_id, booking.provider_id, booking.resolved_by):
        raise HTTPException(403, 'Апелляцию рассматривает другой независимый модератор')
    payout = int(Decimal(payload.provider_fh) * 100)
    if not 0 <= payout <= booking.price_units:
        raise HTTPException(422, 'Сумма должна быть в пределах стоимости обмена')
    delta = payout - booking.settled_units
    customer = db.get(User, booking.customer_id)
    provider = db.get(User, booking.provider_id)
    fund = db.get(Fund, 1) if booking.founder_backed else None
    offer = db.get(Offer, booking.offer_id)
    if delta > customer.available_units:
        raise HTTPException(409, 'Для увеличения выплаты недостаточно доступных FH заказчика. Решение пока не применено.')
    if not fund and -delta > provider.available_units:
        raise HTTPException(409, 'Для возврата недостаточно доступных FH исполнителя. Апелляция остаётся открытой.')
    if fund and delta > 0:
        held_pledge = db.scalar(select(func.coalesce(func.sum(Booking.price_units), 0))
                                .where(Booking.offer_id == offer.id, Booking.status.in_(ACTIVE_STATUSES)))
        if delta > min(-fund.balance_units, offer.pledge_remaining_units - held_pledge):
            raise HTTPException(409, 'Для корректировки требуется свободное обеспечение фонда')
    if delta:
        customer.available_units -= delta
        if fund:
            fund.balance_units += delta
            offer.pledge_remaining_units -= delta
        else:
            provider.available_units += delta
        operation = f'appeal:{appeal.id}'
        journal(db, customer.id, -delta, 'correction', booking.id, payload.reason, operation)
        journal(db, 'fund' if fund else provider.id, delta, 'correction', booking.id, payload.reason, operation)
    booking.settled_units = payout
    booking.status = 'completed' if payout == booking.price_units else 'resolved'
    booking.reason = payload.reason
    appeal.status = 'resolved'
    appeal.reviewed_by = user.id
    appeal.resolution_reason = payload.reason
    event(db, booking, user.id, 'appeal_resolved', payload.reason)
    db.commit()
    return booking_data(booking, db)


@app.post('/api/moderation/tasks/{task_id}/approve')
def approve_task(task_id: str, user: User = Depends(founder), db: Session = Depends(get_db)):
    lock_state(db)
    task = db.get(CommunityTask, task_id)
    if not task:
        raise HTTPException(404, 'Задание не найдено')
    if user.id == task.claimant_id:
        raise HTTPException(403, 'Свой результат подтверждать нельзя')
    existing = db.scalar(select(TaskApproval).where(TaskApproval.task_id == task.id, TaskApproval.founder_id == user.id))
    if existing:
        return task_data(task, db)
    if task.status != 'submitted':
        raise HTTPException(409, 'Сначала участник должен сдать результат')
    db.add(TaskApproval(task_id=task.id, founder_id=user.id))
    db.flush()
    count = db.scalar(select(func.count(TaskApproval.id)).where(TaskApproval.task_id == task.id))
    if count >= 2:
        fund = db.get(Fund, 1)
        claimant = db.get(User, task.claimant_id)
        if fund.reserved_units < task.price_units:
            raise HTTPException(409, 'Резерв фонда требует проверки')
        fund.reserved_units -= task.price_units
        fund.balance_units -= task.price_units
        claimant.available_units += task.price_units
        operation = f'task:{task.id}'
        journal(db, 'fund', -task.price_units, 'community', task.id, task.title, operation)
        journal(db, claimant.id, task.price_units, 'community', task.id, task.title, operation)
        task.status = 'completed'
    db.commit()
    return task_data(task, db)


@app.post('/api/moderation/tasks/{task_id}/return')
def return_task(task_id: str, payload: S.MessageInput, user: User = Depends(founder), db: Session = Depends(get_db)):
    lock_state(db)
    task = db.get(CommunityTask, task_id)
    if not task or task.status != 'submitted':
        raise HTTPException(409, 'Задание не ожидает проверки')
    if task.claimant_id == user.id:
        raise HTTPException(403, 'Свой результат проверять нельзя')
    for approval in db.scalars(select(TaskApproval).where(TaskApproval.task_id == task.id)):
        db.delete(approval)
    task.status = 'claimed'
    task.claimed_at = now()
    task.evidence += '\n\n' + t('Замечание проверяющего: ') + payload.text
    db.commit()
    return task_data(task, db)


@app.post('/api/moderation/tasks/{task_id}/cancel')
def close_task(task_id: str, payload: S.MessageInput, user: User = Depends(founder), db: Session = Depends(get_db)):
    lock_state(db)
    task = db.get(CommunityTask, task_id)
    if not task or task.status != 'open':
        raise HTTPException(409, 'Можно закрыть только свободное задание')
    fund = db.get(Fund, 1)
    fund.reserved_units -= task.price_units
    task.status = 'cancelled'
    task.evidence = payload.text
    db.commit()
    return task_data(task, db)


@app.post('/api/moderation/users/{user_id}/restrict')
def restrict_user(user_id: str, payload: S.RestrictionInput, user: User = Depends(moderator), db: Session = Depends(get_db)):
    lock_state(db)
    subject = db.get(User, user_id)
    if not subject:
        raise HTTPException(404, 'Участник не найден')
    if subject.id == user.id or subject.role != 'member':
        raise HTTPException(403, 'Эта операция доступна только для другого обычного участника')
    subject.suspended = payload.suspended
    db.add(ModerationLog(actor_id=user.id, subject_id=subject.id,
                         action='restrict' if payload.suspended else 'restore', reason=payload.reason))
    db.commit()
    return {'id': subject.id, 'suspended': subject.suspended}


@app.get('/api/blocks')
def blocks(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return [{'id': b.blocked_id, 'name': db.get(User, b.blocked_id).name}
            for b in db.scalars(select(Block).where(Block.user_id == user.id))]


@app.delete('/api/blocks/{blocked_id}')
def unblock_user(blocked_id: str, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lock_state(db)
    row = db.scalar(select(Block).where(Block.user_id == user.id, Block.blocked_id == blocked_id))
    if row:
        db.delete(row)
    db.commit()
    return {'ok': True}


@app.post('/api/blocks')
def block_user(payload: S.BlockInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lock_state(db)
    if payload.blocked_id == user.id or not db.get(User, payload.blocked_id):
        raise HTTPException(422, 'Выберите другого участника')
    if not db.scalar(select(Block).where(Block.user_id == user.id, Block.blocked_id == payload.blocked_id)):
        db.add(Block(user_id=user.id, blocked_id=payload.blocked_id))
    db.commit()
    return {'ok': True}


from .agent import router as agent_router
app.include_router(agent_router, prefix='/api')
from .bridge import router as bridge_router
app.include_router(bridge_router, prefix='/api')
