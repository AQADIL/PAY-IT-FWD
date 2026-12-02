import asyncio
import json
from types import SimpleNamespace

import anthropic
from fastapi import HTTPException
import pytest
from sqlalchemy import func, select

from app import agent
from app.localization import LANGUAGE_NAMES, current_language
from app.models import LedgerEntry, Offer
from tests.test_agent import db, member, mock_provider
from tests.test_core import ok, system


def output(draft_changes=None):
    return {'draft': {'title': 'Keyboard navigation check',
                     'description': 'I will check a small website using a keyboard and list reproducible issues. Provide the public pages to review.',
                     'category': 'digital', 'minutes': 30, 'skill': 1, 'mental': 1, 'physical': 0} | (draft_changes or {}),
            'boundaries': ['A practical check, not a certification.'], 'clarifying_question': None}


def response(data):
    return SimpleNamespace(content=[anthropic.types.TextBlock(type='text', text=json.dumps(data))])


def test_offer_draft_is_editable_proposal_and_never_publishes_or_mints(system, monkeypatch):
    actor = system[0]('Member')
    create = mock_provider(monkeypatch, response(output()))
    result = ok(actor.post('/agent/offer-draft', {'skills': 'I can test keyboard navigation.', 'minutes': 30}))
    assert result['draft_only'] and result['requires_moderation']
    assert result['draft']['mode'] == 'online' and result['draft']['founder_backed'] is False
    assert result['draft']['evidence_url'] == ''
    assert result['quote']['price_fh'] == '0.75'
    assert result['draft']['minutes'] == 30
    with system[1]() as session:
        assert session.scalar(select(func.count(Offer.id))) == 0
        assert session.scalar(select(func.count(LedgerEntry.id))) == 0
    sent = json.loads(create.await_args.kwargs['messages'][0]['content'])
    assert sent == {'skills': 'I can test keyboard navigation.', 'description': '', 'minutes': 30}
    assert actor.user['email'] not in str(create.await_args.kwargs)
    assert actor.post('/agent/offer-draft', {'skills': 'Keyboard testing', 'role': 'founder'}).status_code == 422


@pytest.mark.parametrize('changes', [
    {'minutes': 45}, {'minutes': 17}, {'skill': 3}, {'category': 'medical'}, {'founder_backed': True},
])
def test_untrusted_provider_output_cannot_override_duration_or_scope(db, monkeypatch, changes):
    user = member(db)
    mock_provider(monkeypatch, response(output(changes)))
    with pytest.raises(HTTPException) as error:
        asyncio.run(agent.offer_draft(agent.OfferDraftRequest(skills='Keyboard navigation testing', minutes=30), user))
    assert error.value.status_code == 502
    assert db.scalar(select(func.count(Offer.id))) == 0


def test_unsafe_or_unclear_scope_can_return_question_without_a_draft(db, monkeypatch):
    user = member(db)
    mock_provider(monkeypatch, response({'draft': None, 'boundaries': ['Regulated advice is outside the supported scope.'],
        'clarifying_question': 'Could you offer help explaining public information instead?'}))
    result = asyncio.run(agent.offer_draft(agent.OfferDraftRequest(skills='I want to provide regulated advice.'), user))
    assert result['draft'] is None and result['quote'] is None
    assert result['clarifying_question']
    assert result['requires_moderation']


def test_draft_accepts_one_clarifying_question_only(db, monkeypatch):
    user = member(db)
    proposal = output() | {'clarifying_question': 'Which pages? How many?'}
    mock_provider(monkeypatch, response(proposal))
    with pytest.raises(HTTPException) as error:
        asyncio.run(agent.offer_draft(agent.OfferDraftRequest(skills='I can test navigation.', minutes=30), user))
    assert error.value.status_code == 502


@pytest.mark.parametrize('language', ['en', 'kk', 'ru'])
def test_draft_language_is_selected_without_rewriting_member_input(db, monkeypatch, language):
    user = member(db)
    create = mock_provider(monkeypatch, response(output()))
    token = current_language.set(language)
    try:
        request = agent.OfferDraftRequest(skills='Қазақ тілін түсіндіре аламын', description='Ввод участника без изменения', minutes=30)
        result = asyncio.run(agent.offer_draft(request, user))
        assert result['language'] == language
        assert f'selected response language is {LANGUAGE_NAMES[language]}' in create.await_args.kwargs['system']
        assert json.loads(create.await_args.kwargs['messages'][0]['content']) == request.model_dump()
    finally:
        current_language.reset(token)


def test_suspended_account_cannot_request_draft(db, monkeypatch):
    user = member(db, suspended=True)
    create = mock_provider(monkeypatch)
    with pytest.raises(HTTPException) as error:
        asyncio.run(agent.offer_draft(agent.OfferDraftRequest(skills='Keyboard navigation testing'), user))
    assert error.value.status_code == 403 and create.await_count == 0
