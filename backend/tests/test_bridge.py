from itertools import combinations
from types import SimpleNamespace

from fastapi.testclient import TestClient
import pytest
from sqlalchemy import func, select

from app import bridge, main
from app.models import Block, CommunityTask, Fund, LedgerEntry, Offer, StateLock, User
from tests.test_core import invariant, offer, ok, participants, system, task_payload


def task(minutes, units):
    return SimpleNamespace(minutes=minutes, price_units=units)


@pytest.mark.parametrize('tasks,gap', [
    ([task(30, 100), task(20, 75), task(20, 75)], 150),
    ([task(30, 170), task(15, 80), task(15, 100)], 150),
    ([task(15, 180), task(30, 150)], 150),
    ([task(15, 31), task(30, 63), task(15, 38), task(45, 94)], 125),
    ([task(30, 100)], 150),
    ([task(15, 25), task(15, 25)], 0),
])
def test_dynamic_program_matches_exhaustive_objective(tasks, gap):
    result = bridge.minimum_time_tasks(tasks, gap)
    options = []
    for count in range(len(tasks) + 1):
        for indexes in combinations(range(len(tasks)), count):
            earned = sum(tasks[index].price_units for index in indexes)
            minutes = sum(tasks[index].minutes for index in indexes)
            options.append((indexes, earned, minutes))
    covering = [option for option in options if option[1] >= gap]
    if covering:
        expected = min(covering, key=lambda item: (item[2], item[1] - gap, len(item[0]), item[0]))
    else:
        expected = min(options, key=lambda item: (-item[1], item[2], len(item[0]), item[0]))
    assert (result.task_indexes, result.earned_units, result.minutes) == expected
    assert result.complete_search
    assert len(set(result.task_indexes)) == len(result.task_indexes)


def test_bounded_search_discloses_partial_optimum(monkeypatch):
    monkeypatch.setattr(bridge, 'MAX_CANDIDATES', 1)
    result = bridge.minimum_time_tasks([task(30, 100), task(15, 150)], 150)
    assert not result.complete_search
    assert result.earned_units == 100 and result.task_indexes == (0,)


def setup_bridge(system):
    member, factory = system
    first = member('FirstFounder', 'founder')
    second = member('SecondFounder', 'founder')
    customer = member('Customer')
    provider = member('Provider')
    offer(first, second, minutes=480, founder_backed=True)
    target = offer(provider, second, minutes=90)
    slower = ok(first.post('/moderation/tasks', task_payload(90)), 201)
    fast_payload = task_payload(30) | {'skill': 1, 'mental': 1}
    fast_one = ok(first.post('/moderation/tasks', fast_payload), 201)
    fast_two = ok(first.post('/moderation/tasks', fast_payload), 201)
    return first, second, customer, provider, target, [slower, fast_one, fast_two], factory


def financial_snapshot(factory):
    with factory() as db:
        fund = db.get(Fund, 1)
        return (fund.balance_units, fund.reserved_units, db.get(StateLock, 1).version,
                list(db.execute(select(User.id, User.available_units, User.held_units).order_by(User.id))),
                db.scalar(select(func.count(LedgerEntry.id))),
                list(db.execute(select(CommunityTask.id, CommunityTask.status, CommunityTask.claimant_id)
                                .order_by(CommunityTask.id))))


def test_bridge_uses_real_backing_and_minimum_time_without_any_mutation(system):
    first, second, customer, provider, target, tasks, factory = setup_bridge(system)
    before = financial_snapshot(factory)
    result = ok(customer.get('/bridge?offer_id=' + target['id']))
    assert financial_snapshot(factory) == before
    assert result['fund'] == {'backing_fh': '8.00', 'debt_fh': '0.00', 'reserved_fh': '3.00',
                              'limit_fh': '50.00', 'available_fh': '5.00', 'healthy': True}
    assert result['wallet'] == {'available_fh': '0.00', 'held_fh': '0.00'}
    assert result['gap_fh'] == '1.50'
    assert result['plan']['status'] == 'earn_first'
    assert result['plan']['total_minutes'] == 60
    assert result['plan']['earned_fh'] == '1.50'
    assert result['plan']['remaining_gap_fh'] == '0.00'
    assert result['plan']['covered'] and result['plan']['search_complete']
    assert {t['id'] for t in result['plan']['tasks']} == {tasks[1]['id'], tasks[2]['id']}
    assert result['can_claim_now'] and result['active_task'] is None
    assert result['launch']['code'] == 'tasks_available'
    invariant(factory)


def test_bridge_respects_private_targets_and_never_counts_claimed_work(system):
    first, second, customer, provider, target, tasks, factory = setup_bridge(system)
    assert ok(first.get('/bridge?offer_id=' + target['id']))['tasks'] == []
    ok(customer.post(f'/community/tasks/{tasks[1]["id"]}/claim'))
    result = ok(customer.get('/bridge?offer_id=' + target['id']))
    assert result['active_task']['id'] == tasks[1]['id']
    assert result['active_task']['status'] == 'claimed'
    assert not result['can_claim_now'] and result['gap_fh'] == '1.50'
    assert all(t['id'] != tasks[1]['id'] for t in result['tasks'])
    assert result['launch']['code'] == 'earning_in_progress'
    assert customer.get('/bridge?offer_id=not-an-offer').status_code == 404
    assert provider.get('/bridge?offer_id=' + target['id']).status_code == 404
    ok(customer.post('/blocks', {'blocked_id': provider.user['id']}))
    assert customer.get('/bridge?offer_id=' + target['id']).status_code == 404
    assert all(o['provider_id'] != provider.user['id'] for o in ok(customer.get('/bridge'))['offers'])
    with factory.begin() as db:
        db.add(Block(user_id=second.user['id'], blocked_id=customer.user['id']))
        db.get(Offer, target['id']).status = 'pending'
    assert customer.get('/bridge?offer_id=' + target['id']).status_code == 404


def test_bridge_ready_and_shortfall_are_not_confused_with_future_earnings(system):
    first, second, customer, provider, target, factory = participants(system)
    ready = ok(customer.get('/bridge?offer_id=' + target['id']))
    assert ready['plan']['status'] == 'ready'
    assert ready['plan']['covered'] and ready['gap_fh'] == '0.00'
    assert ready['plan']['tasks'] == [] and ready['plan']['earned_fh'] == '0.00'
    expensive = offer(provider, second, minutes=480, skill=2, mental=2, evidence_url='https://example.invalid/work')
    shortfall = ok(customer.get('/bridge?offer_id=' + expensive['id']))
    assert shortfall['plan']['status'] == 'shortfall'
    assert not shortfall['plan']['covered'] and shortfall['plan']['remaining_gap_fh'] == '14.00'
    assert shortfall['wallet']['available_fh'] == '2.00'
    invariant(factory)


def test_bridge_unfunded_and_inconsistent_fund_states_are_explicit(system):
    member, factory = system
    customer = member('Customer')
    before = financial_snapshot(factory)
    response = ok(customer.get('/bridge'))
    assert response['launch']['code'] == 'pledges_needed'
    assert response['offers'] == [] and response['tasks'] == []
    assert response['plan']['status'] == 'choose_target' and not response['plan']['covered']
    assert financial_snapshot(factory) == before
    with factory.begin() as db:
        db.get(Fund, 1).reserved_units = 100
    response = ok(customer.get('/bridge'))
    assert response['launch']['code'] == 'fund_review'
    assert not response['fund']['healthy'] and not response['can_claim_now']
    assert response['plan']['tasks'] == []


@pytest.mark.parametrize('language,word', [('en', 'founder'), ('kk', 'негізін'), ('ru', 'основателя')])
def test_bridge_requires_auth_and_localizes_only_system_copy(system, language, word):
    client = TestClient(main.app)
    assert client.get('/api/bridge', headers={'Accept-Language': language}).status_code == 401
    client.close()
    actor = system[0]('Member')
    response = ok(actor.request('GET', '/bridge', headers={'Accept-Language': language}))
    assert response['language'] == language
    assert word in response['launch']['message']
