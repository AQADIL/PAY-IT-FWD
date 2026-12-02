from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event, func, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.schema import CreateSchema, DropSchema

from app import auth, main, services
from app.db import Base, get_db
from app.models import Booking, CommunityTask, Fund, LedgerEntry, StateLock, User, now
from app.pricing import quote


PASSWORD = 'test-password-for-isolated-fixtures'


class Actor:
    def __init__(self, client, user):
        self.client = client
        self.user = user

    def request(self, method, path, **kwargs):
        headers = kwargs.pop('headers', {})
        headers.setdefault('X-CSRF-Token', self.client.cookies.get('csrf_token', ''))
        return self.client.request(method, '/api' + path, headers=headers, **kwargs)

    def get(self, path):
        return self.request('GET', path)

    def post(self, path, payload=None):
        return self.request('POST', path, json=payload)


@pytest.fixture
def system(tmp_path):
    test_url = os.environ.get('TEST_DATABASE_URL')
    schema_name = None
    if test_url:
        assert test_url.startswith('postgresql'), 'TEST_DATABASE_URL must name an isolated PostgreSQL test database'
        base_engine = create_engine(test_url, pool_pre_ping=True)
        schema_name = 'payitfwd_test_' + uuid4().hex
        with base_engine.begin() as connection:
            connection.execute(CreateSchema(schema_name))
        engine = base_engine.execution_options(schema_translate_map={None: schema_name})
    else:
        engine = create_engine(f'sqlite:///{tmp_path / "isolated.db"}',
                               connect_args={'check_same_thread': False, 'timeout': 30})
        base_engine = engine

        @event.listens_for(engine, 'connect')
        def configure(connection, record):
            connection.execute('PRAGMA foreign_keys=ON')
            connection.execute('PRAGMA journal_mode=WAL')
            connection.execute('PRAGMA busy_timeout=30000')

    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    with factory.begin() as db:
        db.add(StateLock(id=1, version=0))
        db.add(Fund(id=1, balance_units=0, reserved_units=0))

    def database():
        with factory() as db:
            try:
                yield db
            finally:
                db.rollback()

    main.app.dependency_overrides[get_db] = database
    auth._attempts.clear()
    clients = []

    def member(name, role='member'):
        client = TestClient(main.app)
        clients.append(client)
        response = client.post('/api/auth/register', json={'name': name, 'email': name.lower() + '@example.test',
                               'password': PASSWORD, 'adult_confirmed': True})
        assert response.status_code == 201, response.text
        actor = Actor(client, response.json())
        if role != 'member':
            with factory.begin() as db:
                db.get(User, actor.user['id']).role = role
        return actor

    yield member, factory
    main.app.dependency_overrides.clear()
    for client in clients:
        client.close()
    if schema_name:
        with base_engine.begin() as connection:
            connection.execute(DropSchema(schema_name, cascade=True))
    base_engine.dispose()


def ok(response, code=200):
    assert response.status_code == code, response.text
    return response.json()


def task_payload(minutes=60):
    return {'title': 'Проверить доступность', 'description': 'Проверить навигацию сайта с клавиатуры и передать отчёт.',
            'minutes': minutes, 'skill': 0, 'mental': 0, 'physical': 0}


def earn(member, first, second, minutes=120):
    offer(first, second, minutes=minutes, founder_backed=True)
    task = ok(first.post('/moderation/tasks', task_payload(minutes)), 201)
    ok(member.post(f'/community/tasks/{task["id"]}/claim'))
    ok(member.post(f'/community/tasks/{task["id"]}/submit', {'evidence': 'Отчёт с результатами проверки: все замечания перечислены.'}))
    initial = ok(first.post(f'/moderation/tasks/{task["id"]}/approve'))
    assert initial['status'] == 'submitted'
    assert ok(member.get('/wallet'))['available_fh'] == '0.00'
    result = ok(second.post(f'/moderation/tasks/{task["id"]}/approve'))
    assert result['status'] == 'completed'
    return task


def offer(provider, moderator, **changes):
    payload = task_payload(60) | {'category': 'digital', 'mode': 'online'} | changes
    created = ok(provider.post('/offers', payload), 201)
    assert created['status'] == 'pending'
    return ok(moderator.post(f'/moderation/offers/{created["id"]}', {'approve': True, 'reason': 'Условия и пример проверены'}))


def book(customer, offer_data, **changes):
    payload = {'offer_id': offer_data['id'], 'scheduled_at': (now() + timedelta(minutes=5)).isoformat(),
               'idempotency_key': str(uuid4())} | changes
    return customer.post('/bookings', payload), payload


def action(actor, booking, name, **changes):
    return actor.post(f'/bookings/{booking["id"]}/action',
                      {'action': name, 'idempotency_key': str(uuid4())} | changes)


def invariant(factory):
    with factory() as db:
        assert db.scalar(select(func.coalesce(func.sum(LedgerEntry.amount_units), 0))) == 0
        user_total = db.scalar(select(func.coalesce(func.sum(User.available_units + User.held_units), 0)))
        assert user_total + db.get(Fund, 1).balance_units == 0
        fund = db.get(Fund, 1)
        assert fund.reserved_units - fund.balance_units <= min(services.FUND_LIMIT_UNITS, services.backing_units(db))
        for user in db.scalars(select(User)):
            assert user.available_units >= 0 and user.held_units >= 0
        for operation in db.execute(select(LedgerEntry.operation_id, func.sum(LedgerEntry.amount_units))
                                    .group_by(LedgerEntry.operation_id)):
            assert operation[1] == 0


def participants(system, founder_provider=False):
    member, factory = system
    first = member('FounderOne', 'founder')
    second = member('FounderTwo', 'founder')
    customer = member('Customer')
    provider = first if founder_provider else member('Provider')
    earn(customer, first, second)
    listing = offer(provider, second, founder_backed=founder_provider)
    return first, second, customer, provider, listing, factory


def test_registration_csrf_origin_roles_and_password(system):
    member, factory = system
    alice = member('Alice')
    assert alice.user['available_fh'] == '0.00'
    assert alice.user['role'] == 'member'
    assert alice.client.patch('/api/profile', json={'bio': 'Changed'}).status_code == 403
    assert alice.request('PATCH', '/profile', json={'bio': 'Changed'}, headers={'Origin': 'https://evil.invalid'}).status_code == 403
    assert alice.request('PATCH', '/profile', json={'role': 'founder'}).status_code == 422
    assert alice.get('/moderation').status_code == 403
    updated = ok(alice.request('PATCH', '/profile', json={'skills': 'Python', 'city': 'Астана'}))
    assert updated['skills'] == 'Python'
    with factory() as db:
        stored = db.get(User, alice.user['id']).password_hash
        assert stored != PASSWORD and auth.verify_password(PASSWORD, stored)
        assert not auth.verify_password('incorrect-password', stored)
    ok(alice.post('/auth/logout'))
    assert alice.get('/auth/me').status_code == 401
    assert alice.post('/auth/login', {'email': 'alice@example.test', 'password': 'incorrect-password'}).status_code == 401
    assert ok(alice.post('/auth/login', {'email': 'alice@example.test', 'password': PASSWORD}))['name'] == 'Alice'


def test_quote_rounding_and_boundaries(system):
    member, _ = system
    alice = member('Alice')
    result = quote(minutes=15, skill=1, mental=0, physical=0)
    assert result['price_fh'] == '0.31'
    assert quote(minutes=15, skill=2, mental=2, physical=2)['price_fh'] == '0.50'
    assert quote(minutes=60, skill=0, mental=2, physical=2)['price_fh'] == '1.50'
    assert alice.post('/quotes/preview', {'minutes': 16, 'skill': 1, 'mental': 0, 'physical': 0}).status_code == 422
    assert alice.post('/quotes/preview', {'minutes': 60, 'skill': 3, 'mental': 0, 'physical': 0}).status_code == 422


def test_complete_lifecycle_and_idempotent_settlement(system):
    first, second, customer, provider, listing, factory = participants(system)
    response, payload = book(customer, listing)
    booking = ok(response, 201)
    again = ok(customer.post('/bookings', payload), 201)
    assert again['id'] == booking['id']
    assert customer.post('/bookings', payload | {'scheduled_at': (now() + timedelta(days=1)).isoformat()}).status_code == 409
    assert ok(customer.get('/wallet'))['held_fh'] == '1.00'
    assert action(customer, booking, 'accept').status_code == 409
    ok(action(provider, booking, 'accept'))
    assert action(provider, booking, 'complete').status_code == 409
    ok(action(provider, booking, 'start'))
    assert action(provider, booking, 'complete').status_code == 409
    assert ok(action(customer, booking, 'start'))['status'] == 'in_progress'
    ok(customer.post(f'/bookings/{booking["id"]}/messages', {'text': 'Условия согласованы'}), 201)
    assert ok(action(provider, booking, 'complete'))['status'] == 'awaiting_confirmation'
    key = str(uuid4())
    assert ok(action(customer, booking, 'complete', idempotency_key=key))['status'] == 'completed'
    assert ok(action(customer, booking, 'complete', idempotency_key=key))['status'] == 'completed'
    assert action(customer, booking, 'complete').status_code == 409
    assert ok(customer.get('/wallet'))['available_fh'] == '1.00'
    assert ok(customer.get('/wallet'))['held_fh'] == '0.00'
    assert ok(provider.get('/wallet'))['available_fh'] == '1.00'
    ok(customer.post(f'/bookings/{booking["id"]}/review', {'rating': 5, 'text': 'Задача выполнена полностью'}), 201)
    assert customer.post(f'/bookings/{booking["id"]}/review', {'rating': 1, 'text': 'Повтор'}).status_code == 409
    assert customer.post(f'/bookings/{booking["id"]}/review', {'rating': 9, 'text': 'Неверно'}).status_code == 422
    detail = ok(customer.get(f'/bookings/{booking["id"]}'))
    assert len(detail['messages']) == 1 and len(detail['events']) >= 6
    outsider = system[0]('Outsider')
    assert outsider.get(f'/bookings/{booking["id"]}').status_code == 403
    invariant(factory)


def test_fund_redemption(system):
    first, second, customer, provider, listing, factory = participants(system, founder_provider=True)
    booking = ok(book(customer, listing)[0], 201)
    for actor, operation in [(provider, 'accept'), (provider, 'start'), (customer, 'start'),
                             (provider, 'complete'), (customer, 'complete')]:
        ok(action(actor, booking, operation))
    assert ok(provider.get('/wallet'))['available_fh'] == '0.00'
    assert ok(second.get('/moderation'))['fund']['debt_fh'] == '1.00'
    invariant(factory)


def test_cancel_returns_hold_and_worker_expires_requests(system):
    first, second, customer, provider, listing, factory = participants(system)
    booking = ok(book(customer, listing)[0], 201)
    assert ok(action(customer, booking, 'cancel'))['status'] == 'cancelled'
    assert ok(customer.get('/wallet'))['available_fh'] == '2.00'
    next_booking = ok(book(customer, listing)[0], 201)
    with factory.begin() as db:
        db.get(Booking, next_booking['id']).scheduled_at = now() - timedelta(hours=1)
    with factory() as db:
        assert services.process_due(db) == 1
        assert services.process_due(db) == 0
    assert ok(customer.get('/wallet'))['held_fh'] == '0.00'
    assert ok(customer.get('/wallet'))['available_fh'] == '2.00'
    invariant(factory)


def test_dispute_partial_settlement_requires_independent_moderator(system):
    first, second, customer, provider, listing, factory = participants(system, founder_provider=True)
    booking = ok(book(customer, listing)[0], 201)
    assert action(customer, booking, 'no_show', reason='Исполнитель не пришёл').status_code == 409
    ok(action(customer, booking, 'dispute', reason='Указанный навык не соответствует результату'))
    assert ok(customer.get('/wallet'))['held_fh'] == '1.00'
    resolution = {'provider_fh': '0.25', 'reason': 'Четверть согласованной работы подтверждена обеими сторонами'}
    assert provider.post(f'/moderation/bookings/{booking["id"]}', resolution).status_code == 403
    assert customer.post(f'/moderation/bookings/{booking["id"]}', resolution).status_code == 403
    assert second.post(f'/moderation/bookings/{booking["id"]}', resolution | {'provider_fh': '1.01'}).status_code == 422
    assert ok(second.post(f'/moderation/bookings/{booking["id"]}', resolution))['status'] == 'resolved'
    assert second.post(f'/moderation/bookings/{booking["id"]}', resolution).status_code == 409
    assert ok(customer.get('/wallet'))['available_fh'] == '1.75'
    invariant(factory)


def test_worker_sends_missing_confirmation_to_human_not_payment(system):
    first, second, customer, provider, listing, factory = participants(system)
    booking = ok(book(customer, listing)[0], 201)
    for actor, operation in [(provider, 'accept'), (provider, 'start'), (customer, 'start'), (provider, 'complete')]:
        ok(action(actor, booking, operation))
    with factory.begin() as db:
        db.get(Booking, booking['id']).completion_requested_at = now() - timedelta(hours=49)
    with factory() as db:
        assert services.process_due(db) == 1
    assert ok(customer.get(f'/bookings/{booking["id"]}'))['status'] == 'review'
    assert ok(provider.get('/wallet'))['available_fh'] == '0.00'
    assert ok(customer.get('/wallet'))['held_fh'] == '1.00'
    invariant(factory)


def test_two_founders_fund_cap_and_release_reservations(system):
    member, factory = system
    first = member('FounderOne', 'founder')
    second = member('FounderTwo', 'founder')
    customer = member('Customer')
    assert first.post('/moderation/tasks', task_payload()).status_code == 409
    for _ in range(4):
        offer(first, second, minutes=480, skill=2, mental=2, physical=0,
              evidence_url='https://example.test/portfolio', founder_backed=True)
    task = ok(first.post('/moderation/tasks', task_payload()), 201)
    assert first.post(f'/community/tasks/{task["id"]}/claim').status_code == 409
    ok(customer.post(f'/community/tasks/{task["id"]}/claim'))
    assert second.post(f'/moderation/tasks/{task["id"]}/approve').status_code == 409
    ok(customer.post(f'/community/tasks/{task["id"]}/submit', {'evidence': 'Проведена проверка, приложены выводы и рекомендации.'}))
    ok(first.post(f'/moderation/tasks/{task["id"]}/approve'))
    ok(first.post(f'/moderation/tasks/{task["id"]}/approve'))
    assert ok(customer.get('/wallet'))['available_fh'] == '0.00'
    ok(second.post(f'/moderation/tasks/{task["id"]}/return', {'text': 'Пожалуйста, добавьте результаты мобильной проверки'}))
    assert ok(first.get('/moderation'))['tasks'][0]['approval_count'] == 0
    ok(customer.post(f'/community/tasks/{task["id"]}/submit', {'evidence': 'Добавлены результаты проверки на мобильном устройстве.'}))
    ok(first.post(f'/moderation/tasks/{task["id"]}/approve'))
    ok(second.post(f'/moderation/tasks/{task["id"]}/approve'))
    assert ok(customer.get('/wallet'))['available_fh'] == '1.00'
    created = []
    for _ in range(6):
        created.append(ok(first.post('/moderation/tasks', task_payload(480)), 201))
    assert first.post('/moderation/tasks', task_payload(120)).status_code == 409
    ok(first.post(f'/moderation/tasks/{created[0]["id"]}/cancel', {'text': 'Задание больше не требуется'}))
    ok(first.post('/moderation/tasks', task_payload(120)), 201)
    invariant(factory)


def test_concurrent_duplicate_and_double_spend(system):
    first, second, customer, provider, listing, factory = participants(system)
    payload = {'offer_id': listing['id'], 'scheduled_at': (now() + timedelta(minutes=5)).isoformat(),
               'idempotency_key': str(uuid4())}
    with ThreadPoolExecutor(max_workers=4) as pool:
        responses = list(pool.map(lambda _: customer.post('/bookings', payload), range(4)))
    assert all(response.status_code == 201 for response in responses), [r.text for r in responses]
    assert len({response.json()['id'] for response in responses}) == 1
    assert ok(customer.get('/wallet'))['held_fh'] == '1.00'
    ok(action(customer, responses[0].json(), 'cancel'))
    provider2 = system[0]('ProviderTwo')
    listing2 = offer(provider2, second, minutes=120)
    expensive = offer(provider, second, minutes=120)
    def reserve(listing_data):
        return book(customer, listing_data)[0]
    with ThreadPoolExecutor(max_workers=2) as pool:
        racing = list(pool.map(reserve, [listing2, expensive]))
    assert sorted(r.status_code for r in racing) == [201, 409], [r.text for r in racing]
    assert ok(customer.get('/wallet'))['available_fh'] == '0.00'
    assert ok(customer.get('/wallet'))['held_fh'] == '2.00'
    invariant(factory)


def test_block_restriction_self_dealing_and_evidence(system):
    first, second, customer, provider, listing, factory = participants(system)
    assert book(provider, listing)[0].status_code == 422
    pending = ok(provider.post('/offers', task_payload() | {'category': 'digital', 'skill': 2}), 201)
    assert second.post(f'/moderation/offers/{pending["id"]}', {'approve': True, 'reason': 'Проверено'}).status_code == 422
    assert provider.post('/offers', task_payload() | {'category': 'digital', 'founder_backed': True}).status_code == 403
    assert provider.post('/offers', task_payload() | {'category': 'digital', 'evidence_url': 'javascript:alert(1)'}).status_code == 422
    ok(customer.post('/blocks', {'blocked_id': provider.user['id']}))
    assert all(o['provider_id'] != provider.user['id'] for o in ok(customer.get('/offers')))
    assert book(customer, listing)[0].status_code == 403
    ok(customer.request('DELETE', f'/blocks/{provider.user["id"]}'))
    ok(second.post(f'/moderation/users/{provider.user["id"]}/restrict',
                   {'suspended': True, 'reason': 'Временное ограничение до проверки заявленных навыков'}))
    assert book(customer, listing)[0].status_code == 403
    assert provider.post('/offers', task_payload() | {'category': 'digital'}).status_code == 403
    invariant(factory)


def test_ledger_rows_cannot_be_modified(system):
    first, second, customer, provider, listing, factory = participants(system)
    with factory() as db:
        row = db.scalar(select(LedgerEntry))
        row.amount_units = 999
        with pytest.raises(ValueError, match='immutable'):
            db.commit()
        db.rollback()
    invariant(factory)


def test_appeal_independence_and_compensating_journal(system):
    first, second, customer, provider, listing, factory = participants(system)
    third = system[0]('ThirdReviewer', 'moderator')
    booking = ok(book(customer, listing)[0], 201)
    ok(action(customer, booking, 'dispute', reason='Просим проверить объём выполненной работы'))
    ok(second.post(f'/moderation/bookings/{booking["id"]}',
                   {'provider_fh': '0.75', 'reason': 'Предварительно подтверждены три четверти работы'}))
    appeal = ok(customer.post(f'/bookings/{booking["id"]}/appeal', {'text': 'Новые доказательства подтверждают только половину работы'}), 201)
    corrected = {'provider_fh': '0.50', 'reason': 'Независимая проверка подтверждает половину работы'}
    assert second.post(f'/moderation/appeals/{appeal["id"]}', corrected).status_code == 403
    assert provider.post(f'/moderation/appeals/{appeal["id"]}', corrected).status_code == 403
    result = ok(third.post(f'/moderation/appeals/{appeal["id"]}', corrected))
    assert result['settled_fh'] == '0.50'
    assert ok(customer.get('/wallet'))['available_fh'] == '1.50'
    assert ok(provider.get('/wallet'))['available_fh'] == '0.50'
    assert third.post(f'/moderation/appeals/{appeal["id"]}', corrected).status_code == 409
    assert customer.post(f'/bookings/{booking["id"]}/appeal', {'text': 'Повторное обращение по тому же делу'}).status_code == 409
    with factory() as db:
        original = list(db.scalars(select(LedgerEntry).where(LedgerEntry.operation_id == f'settle:{booking["id"]}')))
        assert sorted(e.amount_units for e in original) == [-75, 75]
        correction = list(db.scalars(select(LedgerEntry).where(LedgerEntry.operation_id == f'appeal:{appeal["id"]}')))
        assert sorted(e.amount_units for e in correction) == [-25, 25]
    invariant(factory)


def test_reviews_stay_blind_until_both_submit(system):
    first, second, customer, provider, listing, factory = participants(system)
    booking = ok(book(customer, listing)[0], 201)
    for actor, operation in [(provider, 'accept'), (provider, 'start'), (customer, 'start'),
                             (provider, 'complete'), (customer, 'complete')]:
        ok(action(actor, booking, operation))
    ok(customer.post(f'/bookings/{booking["id"]}/review', {'rating': 4, 'text': 'Выполнено, сроки немного изменились'}), 201)
    assert ok(provider.get(f'/bookings/{booking["id"]}'))['reviews'] == []
    public_listing = next(o for o in ok(first.get('/offers')) if o['id'] == listing['id'])
    assert public_listing['rating'] is None and public_listing['review_count'] == 0
    ok(provider.post(f'/bookings/{booking["id"]}/review', {'rating': 5, 'text': 'Задача описана понятно'}), 201)
    assert len(ok(provider.get(f'/bookings/{booking["id"]}'))['reviews']) == 2
    public_listing = next(o for o in ok(first.get('/offers')) if o['id'] == listing['id'])
    assert public_listing['rating'] == 4 and public_listing['review_count'] == 1


def test_partial_founder_settlement_retains_real_backing(system):
    first, second, customer, provider, listing, factory = participants(system, founder_provider=True)
    booking = ok(book(customer, listing)[0], 201)
    ok(action(customer, booking, 'dispute', reason='Выполнена только часть согласованной задачи'))
    ok(second.post(f'/moderation/bookings/{booking["id"]}',
                   {'provider_fh': '0.25', 'reason': 'Подтверждена четверть согласованного результата'}))
    remaining = next(o for o in ok(customer.get('/offers')) if o['id'] == listing['id'])
    assert remaining['price_fh'] == '0.75'
    assert remaining['pledge_remaining_fh'] == '0.75'
    new_booking = ok(book(customer, remaining)[0], 201)
    assert new_booking['price_fh'] == '0.75'
    assert book(customer, remaining, scheduled_at=(now() + timedelta(days=1)).isoformat())[0].status_code == 409
    for actor, operation in [(provider, 'accept'), (provider, 'start'), (customer, 'start'),
                             (provider, 'complete'), (customer, 'complete')]:
        ok(action(actor, new_booking, operation))
    assert all(o['id'] != listing['id'] for o in ok(customer.get('/offers')))
    assert book(customer, listing)[0].status_code == 409
    invariant(factory)


def test_no_show_holds_funds_for_human_and_overlap_is_rejected(system):
    first, second, customer, provider, listing, factory = participants(system)
    booking = ok(book(customer, listing)[0], 201)
    ok(action(provider, booking, 'accept'))
    second_provider = system[0]('SecondProvider')
    second_listing = offer(second_provider, first)
    assert book(customer, second_listing)[0].status_code == 409
    with factory.begin() as db:
        db.get(Booking, booking['id']).scheduled_at = now() - timedelta(minutes=20)
    result = ok(action(customer, booking, 'no_show', reason='Исполнитель не присоединился спустя двадцать минут'))
    assert result['status'] == 'disputed'
    assert ok(customer.get('/wallet'))['held_fh'] == '1.00'
    assert ok(provider.get('/wallet'))['available_fh'] == '0.00'
    invariant(factory)


def test_block_cannot_be_bypassed_by_dispute_and_evidence_is_private(system):
    first, second, customer, provider, listing, factory = participants(system)
    booking = ok(book(customer, listing)[0], 201)
    ok(customer.post('/blocks', {'blocked_id': provider.user['id']}))
    assert provider.post(f'/bookings/{booking["id"]}/messages', {'text': 'Заблокированное сообщение'}).status_code == 403
    ok(action(provider, booking, 'dispute', reason='Прошу модератора проверить обстоятельства обмена'))
    assert provider.post(f'/bookings/{booking["id"]}/messages', {'text': 'Повторная попытка контакта'}).status_code == 403
    assert action(provider, booking, 'dispute', reason='Повторная попытка контакта через спор').status_code == 409
    assert action(provider, booking, 'cancel', reason='Повторная попытка контакта через отмену').status_code == 409
    ok(provider.post(f'/bookings/{booking["id"]}/evidence', {'text': 'Приватное описание доказательств для независимого модератора'}), 201)
    assert not any(e['action'] == 'evidence' for e in ok(customer.get(f'/bookings/{booking["id"]}'))['events'])
    assert any(e['action'] == 'evidence' for e in ok(provider.get(f'/bookings/{booking["id"]}'))['events'])
    assert any(e['action'] == 'evidence' for e in ok(second.get(f'/bookings/{booking["id"]}'))['events'])
    invariant(factory)


def test_appeal_never_spends_someone_elses_hold(system):
    first, second, customer, provider, listing, factory = participants(system)
    third = system[0]('ThirdReviewer', 'moderator')
    booking = ok(book(customer, listing)[0], 201)
    ok(action(customer, booking, 'dispute', reason='Необходимо проверить качество результата'))
    ok(second.post(f'/moderation/bookings/{booking["id"]}',
                   {'provider_fh': '1.00', 'reason': 'По доступным материалам работа выполнена полностью'}))
    short_offer = offer(first, second, minutes=60, founder_backed=True)
    spent_booking = ok(book(provider, short_offer, scheduled_at=(now() + timedelta(days=1)).isoformat())[0], 201)
    appeal = ok(customer.post(f'/bookings/{booking["id"]}/appeal', {'text': 'Найдены новые доказательства неполного выполнения'}), 201)
    correction = {'provider_fh': '0.00', 'reason': 'Проверка показала отсутствие согласованного результата'}
    assert third.post(f'/moderation/appeals/{appeal["id"]}', correction).status_code == 409
    assert ok(provider.get('/wallet'))['held_fh'] == '1.00'
    assert any(a['id'] == appeal['id'] for a in ok(third.get('/moderation'))['appeals'])
    ok(action(provider, spent_booking, 'cancel'))
    ok(third.post(f'/moderation/appeals/{appeal["id"]}', correction))
    assert ok(customer.get('/wallet'))['available_fh'] == '2.00'
    invariant(factory)


def test_abandoned_claim_reopens_but_submitted_work_is_preserved(system):
    member, factory = system
    first = member('FounderOne', 'founder')
    second = member('FounderTwo', 'founder')
    customer = member('Customer')
    other = member('OtherMember')
    offer(first, second, minutes=120, founder_backed=True)
    task_one = ok(first.post('/moderation/tasks', task_payload()), 201)
    task_two = ok(first.post('/moderation/tasks', task_payload()), 201)
    claimed = ok(customer.post(f'/community/tasks/{task_one["id"]}/claim'))
    assert claimed['due_at']
    ok(other.post(f'/community/tasks/{task_two["id"]}/claim'))
    ok(other.post(f'/community/tasks/{task_two["id"]}/submit', {'evidence': 'Работа выполнена, ожидает решения основателей'}))
    with factory.begin() as db:
        for identifier in [task_one['id'], task_two['id']]:
            db.get(CommunityTask, identifier).claimed_at = now() - timedelta(hours=services.TASK_CLAIM_TTL_HOURS + 1)
    with factory() as db:
        assert services.process_due(db) == 1
        reopened = db.get(CommunityTask, task_one['id'])
        assert reopened.status == 'open' and reopened.claimant_id is None
        assert reopened.status_reason and not reopened.evidence
        assert db.get(CommunityTask, task_two['id']).status == 'submitted'
        assert db.get(Fund, 1).reserved_units == 200
    assert customer.post(f'/community/tasks/{task_one["id"]}/submit', {'evidence': 'Слишком поздно отправленный результат'}).status_code == 404
    ok(first.post(f'/moderation/tasks/{task_one["id"]}/cancel', {'text': 'Задание больше не актуально'}))
    invariant(factory)
