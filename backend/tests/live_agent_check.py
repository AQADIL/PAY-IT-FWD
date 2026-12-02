import json
import argparse
import secrets

from fastapi.testclient import TestClient
from sqlalchemy import func, select

from tests.manual_environment import isolated_app_database


def main():
    parser = argparse.ArgumentParser(description='Check live AI responses using an isolated temporary database')
    parser.add_argument('--language', choices=['en', 'kk', 'ru'], default='en')
    args = parser.parse_args()
    with isolated_app_database() as database:
        from app.main import app
        from app.models import AgentPlan

        client = TestClient(app)
        result = {}
        try:
            registration = client.post('/api/auth/register', json={
                'name': 'Live integration check', 'email': secrets.token_hex(10) + '@example.invalid',
                'password': secrets.token_urlsafe(24), 'adult_confirmed': True,
            })
            registration.raise_for_status()
            headers = {'X-CSRF-Token': client.cookies.get('csrf_token'), 'Accept-Language': args.language}
            result['requested_language'] = args.language
            plan = client.post('/api/agent/plan', headers=headers, json={
                'goal': 'Хочу улучшить резюме для стажировки. У меня ноль FH. Могу помочь с тестированием сайта.',
                'skills': 'Умею проверять навигацию сайта и описывать найденные ошибки.',
            })
            result['plan_status'] = plan.status_code
            plan_data = plan.json()
            if plan.is_success:
                result['plan'] = {key: plan_data.get(key) for key in ['provider', 'model', 'summary', 'steps', 'constraints', 'trace']}
            else:
                result['plan_error'] = plan_data.get('detail')
            estimate = client.post('/api/agent/quote', headers=headers, json={
                'description': 'За час проверю клавиатурную навигацию небольшого сайта и составлю отчёт с найденными ошибками.',
                'minutes': 60,
            })
            result['quote_status'] = estimate.status_code
            quote_data = estimate.json()
            if estimate.is_success:
                result['quote'] = {key: quote_data.get(key) for key in ['provider', 'model', 'language', 'price_fh', 'skill', 'mental', 'physical', 'reasons', 'clarification', 'requires_moderation']}
            else:
                result['quote_error'] = quote_data.get('detail')
            with database.SessionLocal() as db:
                result['saved_plan_count'] = db.scalar(select(func.count(AgentPlan.id)))
        except Exception as error:
            result['failure_type'] = type(error).__name__
        finally:
            client.close()
        print(json.dumps(result, ensure_ascii=True))


if __name__ == '__main__':
    main()
