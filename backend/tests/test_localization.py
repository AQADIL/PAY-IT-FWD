import ast
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
from types import SimpleNamespace

import anthropic
from fastapi.testclient import TestClient
import pytest
from sqlalchemy import func, select

from app import agent, main
from app.localization import LANGUAGE_NAMES, MESSAGES, current_language, event_text, negotiate_language
from app.models import LedgerEntry, User
from tests.test_agent import mock_provider, tool_response
from tests.test_core import ok, system


@pytest.fixture(autouse=True)
def isolate_lifespan(monkeypatch):
    monkeypatch.setattr(main, 'initialize', lambda: None)


@pytest.mark.parametrize('language,category,sign_in', [
    ('en', 'Learning', 'Sign in to your account.'),
    ('kk', 'Оқу', 'Аккаунтыңызға кіріңіз.'),
    ('ru', 'Обучение', 'Войдите в аккаунт'),
])
def test_categories_and_private_endpoint_errors_use_selected_language(system, language, category, sign_in):
    with TestClient(main.app, raise_server_exceptions=True) as client:
        response = client.get('/api/config', headers={'Accept-Language': language})
        assert response.status_code == 200
        assert response.json()['categories'][0]['label'] == category
        assert response.json()['language'] == language
        assert response.headers['Content-Language'] == language
        assert 'Accept-Language' in response.headers['Vary']
        response = client.get('/api/auth/me', headers={'Accept-Language': language})
        assert response.status_code == 401
        assert response.json() == {'detail': sign_in}


@pytest.mark.parametrize('header,expected', [
    (None, 'en'), ('fr-FR', 'en'), ('kk-KZ,ru;q=0.8,en;q=0.7', 'kk'),
    ('ru;q=0.4,en-US;q=0.8,kk;q=0.6', 'en'), ('ru;q=0,kk;q=0.9', 'kk'),
    ('ru;q=invalid,en;q=0.5', 'en'), ('*;q=0.4,ru;q=0.9', 'ru'),
])
def test_accept_language_negotiation(header, expected):
    assert negotiate_language(header) == expected


def test_parallel_requests_cannot_leak_language(system):
    def request(language):
        with TestClient(main.app) as client:
            result = client.get('/api/config', headers={'Accept-Language': language})
            return result.json()['language'], result.headers['Content-Language']

    languages = ['en', 'kk', 'ru'] * 4
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(request, languages))
    assert results == [(language, language) for language in languages]
    assert current_language.get() == 'en'


@pytest.mark.parametrize('language,validation_word,origin_word', [
    ('en', 'duration', 'origin'), ('kk', 'ұзақтық', 'рұқсат'), ('ru', 'продолжительность', 'Источник'),
])
def test_public_calculator_preserves_validation_and_origin_guards(system, language, validation_word, origin_word):
    client = TestClient(main.app)
    headers = {'Accept-Language': language}
    payload = {'minutes': 15, 'skill': 1, 'mental': 0, 'physical': 0}
    response = client.post('/api/quotes/preview', json=payload, headers=headers)
    assert response.status_code == 200 and response.json()['price_fh'] == '0.31'
    assert not client.cookies
    invalid = client.post('/api/quotes/preview', json=payload | {'minutes': 16}, headers=headers)
    assert invalid.status_code == 422 and validation_word in invalid.json()['detail']
    denied = client.post('/api/quotes/preview', json=payload, headers=headers | {'Origin': 'https://untrusted.invalid'})
    assert denied.status_code == 403 and origin_word in denied.json()['detail']
    assert denied.headers['Content-Language'] == language
    with system[1]() as db:
        assert db.scalar(select(func.count(User.id))) == 0
        assert db.scalar(select(func.count(LedgerEntry.id))) == 0
    client.close()


def test_member_content_is_not_translated(system):
    actor = system[0]('Member')
    user_text = 'Войдите в аккаунт'
    result = ok(actor.request('PATCH', '/profile', json={'bio': user_text, 'skills': 'Қазақ тілі'}, headers={'Accept-Language': 'en'}))
    assert result['bio'] == user_text and result['skills'] == 'Қазақ тілі'
    result = ok(actor.request('GET', '/auth/me', headers={'Accept-Language': 'kk'}))
    assert result['bio'] == user_text and result['skills'] == 'Қазақ тілі'


def test_event_translation_uses_event_origin_not_user_text_matches():
    source = 'Участник подтвердил начало'
    assert event_text('start', source, 'member') == 'A participant confirmed the start.'
    for action in ['disputed', 'evidence', 'appeal', 'resolved']:
        assert event_text(action, source, 'member') == source


@pytest.mark.parametrize('language,summary,trace_label', [
    ('en', 'No services are available yet.', 'Services found'),
    ('kk', 'Қызметтер әлі жоқ.', 'Табылған қызметтер'),
    ('ru', 'Услуг пока нет.', 'Найдено услуг'),
])
def test_agent_plan_and_quote_use_request_language_without_translating_input(system, monkeypatch, language, summary, trace_label):
    actor = system[0]('Member')
    create = mock_provider(monkeypatch, tool_response('find_offers', {}), tool_response('submit_plan',
        {'summary': summary, 'steps': [], 'constraints': []}, 'second'))
    goal = 'Хочу подготовить резюме для стажировки'
    response = actor.request('POST', '/agent/plan', json={'goal': goal}, headers={'Accept-Language': language})
    result = ok(response)
    assert result['language'] == language and result['summary'] == summary
    assert result['trace'][1]['summary'].startswith(trace_label)
    assert f'selected response language is {LANGUAGE_NAMES[language]}' in create.await_args.kwargs['system']
    sent = json.loads(create.await_args.kwargs['messages'][0]['content'])
    assert sent['request']['goal'] == goal
    saved = ok(actor.request('GET', '/agent/plans', headers={'Accept-Language': 'en'}))
    assert saved[0]['summary'] == summary and saved[0]['goal'] == goal and saved[0]['language'] == language

    reasons = {'en': ['Practised skill', 'Routine work', 'Light effort'],
               'kk': ['Тәжірибелік дағды', 'Күнделікті жұмыс', 'Жеңіл жүктеме'],
               'ru': ['Практический навык', 'Рутинная работа', 'Лёгкая нагрузка']}[language]
    create = mock_provider(monkeypatch, SimpleNamespace(content=[anthropic.types.TextBlock(type='text',
        text=json.dumps({'skill': 1, 'mental': 0, 'physical': 0, 'reasons': reasons}))]))
    quote = ok(actor.request('POST', '/agent/quote', json={'description': 'Помочь настроить почтовый клиент', 'minutes': 15},
                              headers={'Accept-Language': language}))
    assert quote['language'] == language and quote['reasons'] == reasons and quote['price_fh'] == '0.31'
    assert f'selected response language is {LANGUAGE_NAMES[language]}' in create.await_args.kwargs['system']


def test_all_declared_http_errors_have_exact_translations():
    missing = []
    for filename in ['main.py', 'auth.py', 'services.py', 'agent.py', 'bridge.py']:
        path = Path(main.__file__).with_name(filename)
        for node in ast.walk(ast.parse(path.read_text(encoding='utf-8'))):
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == 'HTTPException':
                if len(node.args) > 1 and isinstance(node.args[1], ast.Constant) and isinstance(node.args[1].value, str):
                    if node.args[1].value not in MESSAGES:
                        missing.append((filename, node.lineno, node.args[1].value))
    assert not missing
