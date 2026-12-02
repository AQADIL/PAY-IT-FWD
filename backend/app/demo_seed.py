import os
import secrets
from uuid import NAMESPACE_URL, uuid5

from sqlalchemy import select

from .auth import hash_password
from .models import CommunityTask, Fund, Offer, User
from .pricing import RULE_VERSION, price_units
from .services import FUND_LIMIT_UNITS, backing_units, lock_state


TOPICS = [
    ('learning', 'Python basics', 'Основы Python', 'Python негіздері'),
    ('learning', 'Math problem walkthrough', 'Разбор задачи по математике', 'Математика есебін түсіндіру'),
    ('learning', 'Study plan', 'Учебный план', 'Оқу жоспары'),
    ('learning', 'Presentation rehearsal', 'Репетиция презентации', 'Презентацияға дайындық'),
    ('languages', 'English conversation', 'Разговорный английский', 'Ағылшынша сөйлесу'),
    ('languages', 'Kazakh conversation', 'Разговорный казахский', 'Қазақша сөйлесу'),
    ('languages', 'Russian writing practice', 'Практика русского письма', 'Орысша жазу жаттығуы'),
    ('languages', 'Pronunciation practice', 'Практика произношения', 'Айтылым жаттығуы'),
    ('creative', 'Portfolio feedback', 'Обратная связь по портфолио', 'Портфолио туралы пікір'),
    ('creative', 'Poster composition', 'Композиция постера', 'Постер композициясы'),
    ('creative', 'Photo editing basics', 'Основы обработки фото', 'Фото өңдеу негіздері'),
    ('creative', 'Storyboarding session', 'Создание раскадровки', 'Кадрлар жоспарын құру'),
    ('digital', 'Website accessibility check', 'Проверка доступности сайта', 'Сайт қолжетімділігін тексеру'),
    ('digital', 'Spreadsheet formulas', 'Формулы электронных таблиц', 'Электрондық кесте формулалары'),
    ('digital', 'Git workflow practice', 'Практика работы с Git', 'Git жұмысын үйрену'),
    ('digital', 'Website bug report', 'Отчёт об ошибках сайта', 'Сайт қателері туралы есеп'),
    ('career', 'Resume feedback', 'Обратная связь по резюме', 'Түйіндеме туралы пікір'),
    ('career', 'Interview rehearsal', 'Репетиция собеседования', 'Сұхбатқа дайындық'),
    ('career', 'Project pitch feedback', 'Обратная связь по питчу', 'Жоба таныстырылымына пікір'),
    ('career', 'Career goals workshop', 'Планирование карьерных целей', 'Мансап мақсаттарын жоспарлау'),
]


def identifier(value):
    return str(uuid5(NAMESPACE_URL, 'payitfwd:demo:v1:' + value))


def seed_demo(db):
    lock_state(db)
    password_hash = hash_password(os.environ.get('DEMO_PASSWORD') or secrets.token_urlsafe(40))
    users = []
    for index in range(33):
        account_id = identifier(f'user:{index}')
        email = f'founder{index + 1}@demo.payitfwd.invalid' if index < 3 else f'member{index - 2}@demo.payitfwd.invalid'
        existing = db.get(User, account_id)
        if existing is None:
            if db.scalar(select(User.id).where(User.email == email)):
                return
            existing = User(id=account_id, name=f'DEMO · {"Founder" if index < 3 else "Member"} {index + 1:02}',
                email=email, password_hash=password_hash, role='founder' if index < 3 else 'member',
                bio='DEMO: synthetic hackathon test account, not a real member or verified specialist.',
                skills='DEMO: sample learning, language, design and digital skills. Not verified.', city='Astana')
            db.add(existing)
        users.append(existing)
    db.flush()
    for index in range(3):
        pledge_id = identifier(f'pledge:{index}')
        if db.get(Offer, pledge_id) is None and users[index].role == 'founder':
            units = price_units(480, 2, 2, 0)
            db.add(Offer(id=pledge_id, provider_id=users[index].id, title=f'DEMO · Founder service pledge {index + 1}',
                description='DEMO: simulated founder commitment to provide an eight-hour digital project workshop. This is test backing, not a real-world guarantee.',
                category='digital', minutes=480, skill=2, mental=2, physical=0, price_units=units,
                rule_version=RULE_VERSION, status='approved', mode='online', founder_backed=True,
                pledge_remaining_units=units, reviewed_by=users[(index + 1) % 3].id,
                moderation_reason='DEMO: simulated independent approval for hackathon evaluation.'))
    for index in range(60):
        topic = TOPICS[index % len(TOPICS)]
        language = index // len(TOPICS)
        offer_id = identifier(f'offer:{index}')
        if db.get(Offer, offer_id):
            continue
        minutes = (15, 30, 45, 60)[index % 4]
        descriptions = [
            f'DEMO test offer: {topic[1]}. A focused online session with a short written summary. Bring one specific question or public work sample. No credentials or guarantees. Synthetic listing for hackathon testing.',
            f'DEMO тестовое предложение: {topic[2]}. Онлайн-встреча с кратким письменным итогом. Подготовьте один вопрос или открытый пример работы. Без паролей и гарантий. Это учебные данные для хакатона.',
            f'DEMO сынақ ұсынысы: {topic[3]}. Қысқа жазбаша қорытындысы бар онлайн кездесу. Бір сұрақ немесе ашық жұмыс үлгісін дайындаңыз. Құпиясөздер мен кепілдіктер жоқ. Хакатонға арналған жасанды деректер.',
        ]
        db.add(Offer(id=offer_id, provider_id=users[3 + index % 30].id, title='DEMO · ' + topic[language + 1],
            description=descriptions[language], category=topic[0], minutes=minutes, skill=1, mental=1,
            physical=0, price_units=price_units(minutes, 1, 1, 0), rule_version=RULE_VERSION,
            status='approved', mode='online', city='Astana', availability='DEMO: agree on a time before booking.',
            reviewed_by=users[index % 3].id, moderation_reason='DEMO: simulated moderator approval.'))
    db.flush()
    fund = db.get(Fund, 1)
    for index in range(24):
        task_id = identifier(f'task:{index}')
        if db.get(CommunityTask, task_id):
            continue
        units = price_units(30, 0, 0, 0)
        if fund.reserved_units + units - fund.balance_units > min(FUND_LIMIT_UNITS, backing_units(db)):
            break
        topic = TOPICS[index % len(TOPICS)]
        db.add(CommunityTask(id=task_id, creator_id=users[index % 3].id,
            title=f'DEMO · Community resource: {topic[1]}',
            description=f'DEMO test task. Prepare a concise beginner checklist about {topic[1].lower()}, with three useful public resources and a short accessibility check. Synthetic task; rewards require actual submission and two founder approvals inside this demo.',
            minutes=30, skill=0, mental=0, physical=0, price_units=units, status='open'))
        fund.reserved_units += units
        db.flush()
