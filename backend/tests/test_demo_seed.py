from sqlalchemy import func, select

from app.demo_seed import seed_demo
from app.models import CommunityTask, Fund, LedgerEntry, Offer, Review, User
from app.services import backing_units
from tests.test_core import system


def test_demo_seed_is_idempotent_backed_and_does_not_issue_money(system, monkeypatch):
    factory = system[1]
    monkeypatch.setenv('DEMO_PASSWORD', 'isolated-test-password-only')
    with factory.begin() as db:
        seed_demo(db)
    with factory() as db:
        assert db.scalar(select(func.count(User.id))) == 33
        assert db.scalar(select(func.count(Offer.id))) == 63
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
        assert db.scalar(select(func.count(User.id))) == 33
        assert db.scalar(select(func.count(Offer.id))) == 63
        assert db.scalar(select(func.count(CommunityTask.id))) == 24
        assert db.get(User, saved_id).bio == 'Preserve this edit'
        assert db.get(User, saved_id).password_hash == old_hash
        assert db.get(Fund, 1).reserved_units == 1200
