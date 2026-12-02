import pytest

from app.agent import PlanningTools
from app.models import User
from tests.test_core import offer, ok, system


@pytest.mark.parametrize('category', ['household', 'cooking', 'moving', 'repairs', 'wellbeing'])
def test_practical_offer_can_be_moderated_found_and_planned(system, category):
    member, factory = system
    provider = member('provider')
    reviewer = member('reviewer', 'moderator')
    customer = member('customer')
    listing = offer(provider, reviewer, category=category, mode='public', city='Astana',
                    title='Demo practical help', physical=1)
    catalogue = ok(customer.get('/offers?category=' + category))
    assert any(item['id'] == listing['id'] and item['mode'] == 'public' for item in catalogue)
    for locale in ('en', 'kk', 'ru'):
        config = ok(customer.request('GET', '/config', headers={'Accept-Language': locale}))
        assert category in {item['id'] for item in config['categories']}
    with factory() as db:
        tools = PlanningTools(db, db.get(User, customer.user['id']))
        matches = tools.find_offers({'query': '', 'category': category})
        assert any(item['id'] == listing['id'] for item in matches)
    assert ok(customer.get('/wallet'))['available_fh'] == '0.00'
