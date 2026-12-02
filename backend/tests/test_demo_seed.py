from sqlalchemy import func, select

from app import demo_seed
from app.audit import audit_ledger
from app.demo_seed import DEMO_USER_COUNT, EXPANDED_TOPICS, identifier, seed_demo
from app.models import CommunityTask, Fund, LedgerEntry, Offer, Review, User
from app.pricing import price_units
from app.services import backing_units
from tests.test_core import system


def test_demo_seed_is_idempotent_backed_and_does_not_issue_money(system, monkeypatch):
    factory = system[1]
    monkeypatch.setenv('DEMO_PASSWORD', 'isolated-test-password-only')
    with factory.begin() as db:
        seed_demo(db)
    with factory() as db:
        assert db.scalar(select(func.count(User.id))) == DEMO_USER_COUNT == 103
        assert db.scalar(select(func.count(Offer.id))) == 63 + 3 * len(EXPANDED_TOPICS) == 183
        assert db.scalar(select(func.count(CommunityTask.id))) == 24
        assert db.scalar(select(func.count(Review.id))) == 0
        assert db.scalar(select(func.count(LedgerEntry.id))) == 0
        assert db.scalar(select(func.sum(User.available_units + User.held_units))) == 0
        fund = db.get(Fund, 1)
        assert fund.balance_units == 0 and fund.reserved_units == 1200
        assert backing_units(db) == 4800
        saved = db.scalar(select(User).where(User.role == 'member'))
        saved_id, old_hash = saved.id, saved.password_hash
    with factory.begin() as db:
        db.get(User, saved_id).bio = 'Preserve this edit'
        seed_demo(db)
    with factory() as db:
        assert db.scalar(select(func.count(User.id))) == DEMO_USER_COUNT
        assert db.scalar(select(func.count(Offer.id))) == 63 + 3 * len(EXPANDED_TOPICS)
        assert db.scalar(select(func.count(CommunityTask.id))) == 24
        assert db.get(User, saved_id).bio == 'Preserve this edit'
        assert db.get(User, saved_id).password_hash == old_hash
        assert db.get(Fund, 1).reserved_units == 1200
        assert audit_ledger(db)['ok']


def test_expansion_preserves_legacy_records_and_prices_practical_services(system, monkeypatch):
    factory = system[1]
    with monkeypatch.context() as legacy:
        legacy.setattr(demo_seed, 'DEMO_USER_COUNT', 33)
        legacy.setattr(demo_seed, 'EXPANDED_TOPICS', [])
        with factory.begin() as db:
            seed_demo(db)
            original = db.get(Offer, identifier('offer:0'))
            original.title = 'Member edited this title'
            original_provider, original_description = original.provider_id, original.description
    with factory.begin() as db:
        seed_demo(db)
    with factory() as db:
        assert db.scalar(select(func.count(User.id))) == 103
        assert db.scalar(select(func.count(Offer.id))) == 183
        original = db.get(Offer, identifier('offer:0'))
        assert original.title == 'Member edited this title'
        assert original.provider_id == original_provider
        assert original.description == original_description
        assert len({topic[0] for topic in EXPANDED_TOPICS}) == 40
        for topic in EXPANDED_TOPICS:
            for language in ('en', 'ru', 'kk'):
                offer = db.get(Offer, identifier(f'expanded:{topic[0]}:{language}'))
                assert offer.status == 'approved'
                assert offer.mode in ('online', 'public')
                assert offer.physical == (1 if offer.mode == 'public' else 0)
                assert offer.price_units == price_units(offer.minutes, offer.skill, offer.mental, offer.physical)
                assert not offer.title.startswith('DEMO') and 'DEMO:' in offer.description
        assert db.scalar(select(func.count(CommunityTask.id))) == 24
        assert db.scalar(select(func.count(Review.id))) == 0
        assert db.scalar(select(func.count(LedgerEntry.id))) == 0
        assert audit_ledger(db)['ok']


def test_presentation_refresh_is_scoped_and_preserves_state(system):
    from app.demo_seed import refresh_demo_presentation
    factory = system[1]
    with factory.begin() as db:
        seed_demo(db)
        user = db.get(User, identifier('user:3'))
        password_hash = user.password_hash
        user.name = 'DEMO · Member 04'
        offer = db.get(Offer, identifier('offer:0'))
        offer.title = 'Edited by member'
        offer.description = 'My own description'
        outsider = User(id='not-a-seed-user', email='outsider@example.test', name='DEMO · Personal choice', password_hash=password_hash)
        db.add(outsider)
        assert refresh_demo_presentation(db) == 1
        assert refresh_demo_presentation(db) == 0
        assert user.name == 'Member 04' and user.password_hash == password_hash
        assert user.available_units == 0 and user.held_units == 0
        assert offer.title == 'Edited by member' and offer.description == 'My own description'
        assert outsider.name == 'DEMO · Personal choice'
        assert audit_ledger(db)['ok']
