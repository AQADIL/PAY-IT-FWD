import asyncio
import json
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock

import anthropic
import httpx
import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app import agent
from app.db import Base
from app.models import AgentPlan, Block, Booking, CommunityTask, Offer, User
from app.pricing import quote


@pytest.fixture
def db():
    engine = create_engine('sqlite:///:memory:')
    Base.metadata.create_all(engine)
    with Session(engine, expire_on_commit=False) as session:
        yield session
    engine.dispose()


def member(db, name='Member', **values):
    user = User(name=name, email=f'{name.lower()}@example.test', password_hash='test-only', **values)
    db.add(user)
    db.flush()
    return user


def offer(db, provider, **values):
    properties = dict(provider_id=provider.id, title='Помощь с резюме', description='Разобрать опыт и подготовить резюме',
                      category='career', minutes=60, skill=1, mental=1, physical=0, price_units=150, status='approved')
    properties.update(values)
    record = Offer(**properties)
    db.add(record)
    db.flush()
    return record


def community_task(db, creator, **values):
    properties = dict(creator_id=creator.id, title='Проверка доступности', description='Проверить клавиатурную навигацию',
                      minutes=60, skill=1, mental=1, physical=0, price_units=150, status='open')
    properties.update(values)
    record = CommunityTask(**properties)
    db.add(record)
    db.flush()
    return record


def step(**references):
    return {'title': 'Следующий шаг', 'description': 'Обсудить условия и подтвердить время', **references}


def plan(*steps):
    return {'summary': 'Проверенный план', 'steps': list(steps), 'constraints': []}


def tool_response(name, value, identifier='tool-1'):
    block = anthropic.types.ToolUseBlock(type='tool_use', id=identifier, name=name, input=value)
    return SimpleNamespace(content=[block])


def mock_provider(monkeypatch, *responses):
    monkeypatch.setenv('ANTHROPIC_API_KEY', 'unit-test-key')
    monkeypatch.setenv('ANTHROPIC_MODEL', 'unit-test-model')
    monkeypatch.delenv('ANTHROPIC_BASE_URL', raising=False)
    create = AsyncMock(side_effect=list(responses))

    class Client:
        def __init__(self, **options):
            self.messages = SimpleNamespace(create=create)

        async def __aenter__(self):
            return self

        async def __aexit__(self, *arguments):
            return False

    monkeypatch.setattr(agent.anthropic, 'AsyncAnthropic', Client)
    return create


def test_search_excludes_unavailable_and_blocked_providers(db):
    me = member(db, 'Me')
    valid_provider = member(db, 'Valid')
    blocked_provider = member(db, 'Blocked')
    blocking_provider = member(db, 'Blocking')
    suspended_provider = member(db, 'Suspended', suspended=True)
    expected = offer(db, valid_provider)
    offer(db, me)
    offer(db, valid_provider, status='pending')
    offer(db, blocked_provider)
    offer(db, blocking_provider)
    offer(db, suspended_provider)
    db.add_all([Block(user_id=me.id, blocked_id=blocked_provider.id),
                Block(user_id=blocking_provider.id, blocked_id=me.id)])
    db.flush()
    tools = agent.PlanningTools(db, me)
    found = tools.find_offers({})
    assert [item['id'] for item in found] == [expected.id]
    assert 'email' not in found[0]
    assert tools.observed_offers == {expected.id}


def test_phrase_search_finds_portfolio_feedback_without_relaxing_visibility(db):
    me = member(db, 'Me')
    provider = member(db, 'Provider')
    blocked = member(db, 'Blocked')
    blocking = member(db, 'Blocking')
    suspended = member(db, 'Suspended', suspended=True)
    listing = dict(title='Portfolio feedback for junior designers', description='Actionable comments on your selected projects.', category='creative')
    expected = offer(db, provider, **listing)
    offer(db, provider, **listing | {'status': 'pending'})
    offer(db, provider, **listing | {'status': 'rejected'})
    offer(db, provider, **listing | {'category': 'career'})
    offer(db, provider, **listing | {'founder_backed': True, 'pledge_remaining_units': 0})
    for hidden in [me, blocked, blocking, suspended]:
        offer(db, hidden, **listing)
    db.add_all([Block(user_id=me.id, blocked_id=blocked.id), Block(user_id=blocking.id, blocked_id=me.id)])
    db.flush()
    tools = agent.PlanningTools(db, me)
    result = tools.find_offers({'query': 'portfolio review', 'category': 'creative'})
    assert [item['id'] for item in result] == [expected.id]
    assert tools.observed_offers == {expected.id}
    assert 'email' not in result[0]


def test_search_ranks_exact_phrase_and_title_hits_before_description(db):
    me = member(db, 'Me')
    provider = member(db, 'Provider')
    exact = offer(db, provider, title='Portfolio review', description='Detailed project discussion.')
    both = offer(db, provider, title='Review of a designer portfolio', description='Discuss project choices.')
    partial = offer(db, provider, title='Portfolio feedback', description='Discuss project choices.')
    mentioned = offer(db, provider, title='Interview practice', description='Bring your portfolio if it is relevant.')
    offer(db, provider, title='English conversation', description='Practise everyday speaking.')
    result = agent.PlanningTools(db, me).find_offers({'query': 'Please, I need PORTFOLIO review!'})
    assert [item['id'] for item in result] == [exact.id, both.id, partial.id, mentioned.id]


def test_task_search_matches_words_and_preserves_open_task_scope(db):
    me = member(db, 'Me')
    founder = member(db, 'Founder')
    expected = community_task(db, founder, title='Website navigation feedback', description='Record keyboard issues.')
    community_task(db, me, title='Website navigation feedback')
    community_task(db, founder, title='Website navigation feedback', status='claimed', claimant_id=me.id)
    result = agent.PlanningTools(db, me).find_tasks({'query': 'website testing'})
    assert [item['id'] for item in result] == [expected.id]


def test_empty_narrow_search_requires_broadening_without_forcing_a_match(db, monkeypatch):
    me = member(db, 'Me')
    provider = member(db, 'Provider')
    service = offer(db, provider, title='Portfolio feedback', description='Discuss selected design projects.')
    tools = agent.PlanningTools(db, me)
    assert tools.find_offers({'query': 'violin lessons'}) == []
    with pytest.raises(agent.BroaderSearchRequired):
        tools.validate_plan({'summary': 'No suitable services', 'steps': [], 'constraints': []})
    tools.find_offers({'query': ''})
    assert tools.validate_plan({'summary': 'These offers do not teach violin', 'steps': [], 'constraints': []})['steps'] == []

    create = mock_provider(monkeypatch,
        tool_response('find_offers', {'query': 'visual critique'}),
        tool_response('submit_plan', {'summary': 'None found', 'steps': [], 'constraints': []}, 'second'),
        tool_response('find_offers', {'query': '', 'category': None}, 'third'),
        tool_response('submit_plan', plan(step(offer_id=service.id)), 'fourth'))
    result = asyncio.run(agent.build_plan(db, me, agent.PlanRequest(goal='Help me get portfolio feedback')))
    assert result['steps'][0]['offer_id'] == service.id
    assert create.await_count == 4
    assert any('authorised catalogue is not empty' in block.get('content', '')
        for message in create.await_args.kwargs['messages'] if isinstance(message['content'], list)
        for block in message['content'] if isinstance(block, dict))


def test_tasks_are_open_and_not_owned_or_claimed(db):
    me = member(db, 'Me')
    founder = member(db, 'Founder')
    expected = community_task(db, founder)
    community_task(db, me)
    community_task(db, founder, status='claimed', claimant_id=me.id)
    community_task(db, founder, claimant_id=me.id)
    found = agent.PlanningTools(db, me).find_tasks({})
    assert [item['id'] for item in found] == [expected.id]


def test_founder_offers_use_remaining_backing_and_exclude_exhausted(db):
    me = member(db, 'Me', available_units=100)
    founder = member(db, 'Founder', role='founder')
    service = offer(db, founder, founder_backed=True, price_units=150, pledge_remaining_units=75)
    offer(db, founder, founder_backed=True, pledge_remaining_units=0)
    tools = agent.PlanningTools(db, me)
    found = tools.find_offers({})
    assert [item['id'] for item in found] == [service.id]
    assert found[0]['price_fh'] == '0.75'
    assert tools.validate_plan(plan(step(offer_id=service.id)))['steps'][0]['fh'] == '0.75'
    service.pledge_remaining_units = 0
    db.flush()
    with pytest.raises(ValueError):
        tools.validate_plan(plan(step(offer_id=service.id)))


def test_unobserved_ids_and_duplicate_steps_rejected(db):
    me = member(db, 'Me')
    provider = member(db, 'Provider')
    service = offer(db, provider)
    tools = agent.PlanningTools(db, me)
    with pytest.raises(ValueError):
        tools.validate_plan(plan(step(offer_id=service.id)))
    tools.find_offers({})
    with pytest.raises(ValueError):
        tools.validate_plan(plan(step(offer_id=service.id), step(offer_id=service.id)))
    with pytest.raises(ValueError):
        tools.validate_plan(plan(step(offer_id='fabricated-id')))


def test_plan_rechecks_withdrawn_offer_and_claimed_task(db):
    me = member(db, 'Me')
    provider = member(db, 'Provider')
    service = offer(db, provider)
    task = community_task(db, provider)
    tools = agent.PlanningTools(db, me)
    tools.find_offers({})
    tools.find_tasks({})
    service.status = 'rejected'
    task.status = 'claimed'
    db.flush()
    with pytest.raises(ValueError):
        tools.validate_plan(plan(step(offer_id=service.id)))
    with pytest.raises(ValueError):
        tools.validate_plan(plan(step(task_id=task.id)))


def test_money_is_server_derived_and_future_earning_is_conditional(db):
    me = member(db, 'Me', available_units=0)
    provider = member(db, 'Provider')
    service = offer(db, provider, price_units=175)
    task = community_task(db, provider, price_units=150)
    tools = agent.PlanningTools(db, me)
    tools.find_offers({})
    tools.find_tasks({})
    result = tools.validate_plan(plan(step(task_id=task.id), step(offer_id=service.id)))
    assert result['steps'][0]['fh'] == '1.50'
    assert result['steps'][0]['status'] == 'review_required'
    assert result['steps'][1]['fh'] == '1.75'
    assert result['steps'][1]['status'] == 'earn_first'
    assert any('0.25 FH' in item for item in result['constraints'])
    assert any('two approvals' in item for item in result['constraints'])
    assert me.available_units == 0
    assert me.held_units == 0


def test_availability_contains_busy_times_without_private_details(db):
    me = member(db, 'Me')
    provider = member(db, 'Provider')
    other = member(db, 'Other')
    service = offer(db, provider)
    start = datetime.now(timezone.utc) + timedelta(days=1)
    db.add(Booking(offer_id=service.id, customer_id=other.id, provider_id=provider.id,
                   title='Private appointment name', scope='Private scope', minutes=60, price_units=150,
                   rule_version='FH-1', status='confirmed', scheduled_at=start))
    db.flush()
    output = agent.PlanningTools(db, me).inspect_offer({'offer_id': service.id, 'proposed_start': start.isoformat()})
    assert output['requested_slot_available'] is False
    assert output['provider_accepts_new_request'] is False
    assert 'busy_windows_next_30_days' not in output
    assert output['reservation_confirmed'] is False
    assert 'Private' not in str(output)
    assert other.id not in str(output)
    free = agent.PlanningTools(db, me).inspect_offer({'offer_id': service.id, 'proposed_start': (start + timedelta(hours=2)).isoformat()})
    assert free['requested_slot_available'] is True


def test_empty_catalogue_is_honest(db):
    me = member(db, 'Me')
    tools = agent.PlanningTools(db, me)
    assert tools.find_offers({}) == []
    result = tools.validate_plan({'summary': 'Подходящих услуг пока нет', 'steps': [], 'constraints': ['Нужен исполнитель']})
    assert result['steps'] == []


def test_missing_provider_configuration_is_explicit(monkeypatch):
    monkeypatch.delenv('ANTHROPIC_API_KEY', raising=False)
    monkeypatch.delenv('ANTHROPIC_MODEL', raising=False)
    with pytest.raises(HTTPException) as error:
        agent.configuration()
    assert error.value.status_code == 503


def test_provider_errors_do_not_leak_response_or_key():
    response = httpx.Response(401, request=httpx.Request('POST', 'https://example.test'))
    error = anthropic.AuthenticationError('secret-provider-response', response=response, body={'key': 'private'})
    mapped = agent.provider_error(error)
    assert mapped.status_code == 503
    assert 'secret' not in mapped.detail and 'private' not in mapped.detail


def test_real_tool_loop_persists_scoped_plan(db, monkeypatch):
    me = member(db, 'Me', available_units=200)
    provider = member(db, 'Provider')
    service = offer(db, provider)
    create = mock_provider(monkeypatch,
        tool_response('find_offers', {}),
        tool_response('submit_plan', plan(step(offer_id=service.id)), 'tool-2'))
    result = asyncio.run(agent.create_plan(agent.PlanRequest(goal='Хочу подготовить резюме'), db, me))
    assert result['provider'] == 'anthropic'
    assert result['steps'][0]['offer_id'] == service.id
    assert result['steps'][0]['fh'] == '1.50'
    assert result['trace'][1]['tool'] == 'find_offers'
    assert create.await_count == 2
    saved = db.scalar(select(AgentPlan))
    assert saved.user_id == me.id
    assert saved.payload['steps'][0]['offer_id'] == service.id
    assert len(agent.saved_plans(db, me)) == 1
    assert agent.saved_plans(db, provider) == []


def test_invalid_tool_output_is_retried_without_fabricated_ids(db, monkeypatch):
    me = member(db, 'Me')
    create = mock_provider(monkeypatch,
        tool_response('find_offers', {}),
        tool_response('submit_plan', plan(step(offer_id='invented')), 'tool-2'),
        tool_response('submit_plan', {'summary': 'Услуг пока нет', 'steps': [], 'constraints': ['Нужен исполнитель']}, 'tool-3'))
    result = asyncio.run(agent.build_plan(db, me, agent.PlanRequest(goal='Хочу изучать испанский')))
    assert result['steps'] == []
    assert create.await_count == 3
    last_messages = create.await_args.kwargs['messages']
    assert any(item.get('is_error') for message in last_messages if isinstance(message['content'], list)
               for item in message['content'] if isinstance(item, dict))


def test_tool_loop_is_bounded(db, monkeypatch):
    me = member(db, 'Me')
    create = mock_provider(monkeypatch, *[tool_response('find_offers', {}, f'tool-{index}') for index in range(5)])
    with pytest.raises(HTTPException) as error:
        asyncio.run(agent.build_plan(db, me, agent.PlanRequest(goal='Проверить доступные услуги')))
    assert error.value.status_code == 502
    assert create.await_count == 5


def test_quote_uses_same_deterministic_formula(db, monkeypatch):
    me = member(db, 'Me')
    mock_provider(monkeypatch, SimpleNamespace(content=[anthropic.types.TextBlock(type='text', text=json.dumps({
        'skill': 1, 'mental': 0, 'physical': 0,
        'reasons': ['Навык требует практики', 'Задача рутинная', 'Физическая нагрузка лёгкая'],
    }))]))
    result = asyncio.run(agent.suggest_quote(agent.QuoteRequest(description='Помочь настроить почтовый клиент', minutes=15), me))
    assert result['price_fh'] == '0.31'
    assert result['price_fh'] == quote(15, 1, 0, 0)['price_fh']
    assert result['requires_moderation'] is True
    assert result['rule_version'] == 'FH-1'


def test_suspended_account_does_not_call_provider(db, monkeypatch):
    me = member(db, 'Me', suspended=True)
    create = mock_provider(monkeypatch)
    with pytest.raises(HTTPException) as error:
        asyncio.run(agent.create_plan(agent.PlanRequest(goal='Нужна помощь с резюме'), db, me))
    assert error.value.status_code == 403
    assert create.await_count == 0


def test_provider_budget_prevents_parallel_calls_and_recovers(db):
    me = member(db, 'Me')
    with agent.provider_budget(me):
        with pytest.raises(HTTPException) as error:
            with agent.provider_budget(me):
                pytest.fail('Concurrent provider request was admitted')
        assert error.value.status_code == 429
    with agent.provider_budget(me):
        assert me.id in agent._in_flight
    assert me.id not in agent._in_flight
