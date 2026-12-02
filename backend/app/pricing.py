from decimal import Decimal, ROUND_HALF_UP
from typing import Literal

CategoryId = Literal['learning', 'languages', 'creative', 'digital', 'career', 'household', 'cooking', 'moving', 'repairs', 'wellbeing']

RULE_VERSION = 'FH-1'


def offer_price_units(offer):
    return min(offer.price_units, offer.pledge_remaining_units) if offer.founder_backed else offer.price_units


CATEGORIES = [
    {'id': 'learning', 'label': 'Обучение'},
    {'id': 'languages', 'label': 'Языки'},
    {'id': 'creative', 'label': 'Дизайн и творчество'},
    {'id': 'digital', 'label': 'Цифровая помощь'},
    {'id': 'career', 'label': 'Карьера'},
    {'id': 'household', 'label': 'Помощь по хозяйству'},
    {'id': 'cooking', 'label': 'Готовка'},
    {'id': 'moving', 'label': 'Перевозка и хранение'},
    {'id': 'repairs', 'label': 'Мелкий ремонт'},
    {'id': 'wellbeing', 'label': 'Отдых и самочувствие'},
]


def fh(units: int) -> str:
    return f'{Decimal(units) / Decimal(100):.2f}'


def price_units(minutes: int, skill: int, mental: int, physical: int) -> int:
    if minutes < 15 or minutes > 480 or minutes % 15:
        raise ValueError('Продолжительность должна быть от 15 до 480 минут с шагом 15 минут')
    if any(score not in (0, 1, 2) for score in (skill, mental, physical)):
        raise ValueError('Оценки нагрузки должны быть от 0 до 2')
    rate = Decimal(1) + Decimal('0.25') * (skill + max(mental, physical))
    amount = (Decimal(minutes) / Decimal(60) * rate).quantize(Decimal('.01'), rounding=ROUND_HALF_UP)
    return int(amount * 100)


def quote(minutes: int, skill: int, mental: int, physical: int) -> dict:
    units = price_units(minutes, skill, mental, physical)
    rate = Decimal(1) + Decimal('.25') * (skill + max(mental, physical))
    return {'price_fh': fh(units), 'rate_fh': f'{rate:.2f}', 'rule_version': RULE_VERSION,
            'breakdown': {'minutes': minutes, 'skill': skill, 'mental': mental, 'physical': physical,
                          'demand': max(mental, physical), 'weights_provisional': True}}
