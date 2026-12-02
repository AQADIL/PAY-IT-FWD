from dataclasses import dataclass

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .agent import PlanningTools
from .auth import current_user
from .db import get_db
from .localization import current_language, t
from .models import CommunityTask, Fund, Offer, User, now
from .pricing import fh, offer_price_units
from .serializers import iso, offer_data
from .services import FUND_LIMIT_UNITS, backing_units


router = APIRouter(prefix='/bridge', tags=['bridge'])
MAX_CANDIDATES = 200
MAX_DP_UNITS = 10000


@dataclass(frozen=True)
class TaskSelection:
    task_indexes: tuple[int, ...]
    earned_units: int
    minutes: int
    complete_search: bool


def minimum_time_tasks(tasks, gap_units: int) -> TaskSelection:
    if gap_units <= 0 or not tasks:
        return TaskSelection((), 0, 0, True)
    candidates = tasks[:MAX_CANDIDATES]
    total_units = sum(task.price_units for task in candidates)
    # Positive durations mean an optimum cannot include a task whose removal still covers the gap.
    mathematical_cap = min(total_units, gap_units + max(task.price_units for task in candidates) - 1)
    cap = min(mathematical_cap, MAX_DP_UNITS)
    complete = len(tasks) <= MAX_CANDIDATES and cap == mathematical_cap
    states = {0: (0, ())}
    for index, task in enumerate(candidates):
        if task.price_units <= 0 or task.minutes <= 0:
            complete = False
            continue
        for earned, (minutes, chosen) in tuple(states.items()):
            combined = earned + task.price_units
            if combined > cap:
                continue
            proposed = (minutes + task.minutes, chosen + (index,))
            previous = states.get(combined)
            if previous is None or (proposed[0], len(proposed[1]), proposed[1]) < (previous[0], len(previous[1]), previous[1]):
                states[combined] = proposed
    covering = [earned for earned in states if earned >= gap_units]
    if covering:
        earned = min(covering, key=lambda amount: (states[amount][0], amount - gap_units,
                                                   len(states[amount][1]), states[amount][1]))
    else:
        earned = max(states)
    minutes, chosen = states[earned]
    return TaskSelection(chosen, earned, minutes, complete)


def public_task(task):
    return {'id': task.id, 'title': task.title, 'description': task.description, 'minutes': task.minutes,
            'price_fh': fh(task.price_units), 'status': task.status}


@router.get('')
def time_bridge(offer_id: str | None = Query(default=None, max_length=80),
                user: User = Depends(current_user), db: Session = Depends(get_db)):
    policy = PlanningTools(db, user)
    fund = db.get(Fund, 1)
    backing = backing_units(db)
    debt = max(0, -fund.balance_units)
    commitments = db.scalar(select(func.coalesce(func.sum(CommunityTask.price_units), 0))
        .where(CommunityTask.status.in_(['open', 'claimed', 'submitted'])))
    healthy = (fund.balance_units <= 0 and fund.reserved_units >= 0 and commitments == fund.reserved_units
               and debt + fund.reserved_units <= min(FUND_LIMIT_UNITS, backing))
    headroom = max(0, min(FUND_LIMIT_UNITS, backing) - debt - fund.reserved_units)
    offer_rows = db.execute(policy.available_offers().order_by(Offer.created_at, Offer.id).limit(MAX_CANDIDATES + 1)).all()
    offers = [offer_data(row[0], db) for row in offer_rows[:MAX_CANDIDATES]]
    task_rows = list(db.scalars(policy.open_tasks().order_by(CommunityTask.created_at, CommunityTask.id)
                               .limit(MAX_CANDIDATES + 1)))
    task_count = db.scalar(select(func.count()).select_from(policy.open_tasks().subquery()))
    active_task = db.scalar(select(CommunityTask).where(CommunityTask.claimant_id == user.id,
        CommunityTask.status.in_(['claimed', 'submitted'])).order_by(CommunityTask.created_at).limit(1))
    target = None
    gap = 0
    if offer_id is not None:
        target_row = db.execute(policy.available_offers().where(Offer.id == offer_id)).first()
        if target_row is None:
            raise HTTPException(404, 'Предложение недоступно')
        target = offer_data(target_row[0], db)
        gap = max(0, offer_price_units(target_row[0]) - user.available_units)
    selection = minimum_time_tasks(task_rows, gap) if healthy and target else TaskSelection((), 0, 0, True)
    selected = [public_task(task_rows[index]) for index in selection.task_indexes]
    remaining = max(0, gap - selection.earned_units)
    status = ('choose_target' if target is None else 'ready' if gap == 0 else 'fund_review' if not healthy
              else 'earn_first' if remaining == 0 else 'shortfall')
    if not healthy:
        launch_code, launch_text = 'fund_review', 'Фонд требует проверки. Новые часы не предлагаются до устранения расхождения.'
    elif active_task:
        launch_code, launch_text = 'earning_in_progress', 'Сначала завершите текущее задание. Оно не считается заработанными часами до двух подтверждений.'
    elif backing <= 0:
        launch_code, launch_text = 'pledges_needed', 'Первые часы начинаются с услуги основателя: другой модератор одобряет её как вклад в фонд.'
    elif task_rows:
        launch_code, launch_text = 'tasks_available', 'Открытые задания уже обеспечены фондом. Часы начисляются после результата и двух одобрений.'
    else:
        launch_code, launch_text = 'tasks_needed', 'Открытых заданий пока нет. Основатели могут добавить их в пределах свободного обеспечения фонда.'
    conditions = [
        t('Это расчёт по текущему каталогу, а не бронь. Задания и услуги могут стать недоступны.'),
        t('FH начисляются только после выполнения задания и одобрения двух разных основателей. Будущий доход ещё нельзя тратить.'),
        t('Задания выполняются последовательно: одновременно можно принять только одно. План не подтверждает ваши навыки.'),
        t('Минуты — заявленная длительность работы. Ожидание проверки и согласование времени в расчёт не входят.'),
        t('Сначала минимизируется общее время выполнения, затем лишние FH. Если часов недостаточно, показан наименьший достижимый остаток.'),
    ]
    if not selection.complete_search or len(task_rows) > MAX_CANDIDATES:
        conditions.append(t('Поиск ограничен первыми 200 открытыми заданиями и 100 FH. Оптимальность относится только к рассмотренным вариантам.'))
    if user.suspended:
        conditions.append(t('Новые обмены временно ограничены. Обратитесь к модератору.'))
    return {
        'language': current_language.get(), 'generated_at': iso(now()),
        'wallet': {'available_fh': fh(user.available_units), 'held_fh': fh(user.held_units)},
        'fund': {'backing_fh': fh(backing), 'debt_fh': fh(debt), 'reserved_fh': fh(fund.reserved_units),
                 'limit_fh': fh(FUND_LIMIT_UNITS), 'available_fh': fh(headroom), 'healthy': healthy},
        'offers': offers, 'offers_truncated': len(offer_rows) > MAX_CANDIDATES, 'target': target, 'gap_fh': fh(gap),
        'tasks': [public_task(task) for task in task_rows[:MAX_CANDIDATES]],
        'active_task': public_task(active_task) if active_task else None,
        'can_claim_now': healthy and not user.suspended and active_task is None,
        'plan': {'status': status, 'tasks': selected, 'earned_fh': fh(selection.earned_units),
                 'total_minutes': selection.minutes, 'remaining_gap_fh': fh(remaining),
                 'covered': target is not None and remaining == 0, 'excess_fh': fh(max(0, selection.earned_units - gap)),
                 'candidate_count': task_count, 'considered_count': min(task_count, MAX_CANDIDATES),
                 'search_complete': selection.complete_search and len(task_rows) <= MAX_CANDIDATES,
                 'algorithm': 'min_minutes_then_excess_v1'},
        'launch': {'code': launch_code, 'message': t(launch_text)}, 'conditions': conditions,
    }
