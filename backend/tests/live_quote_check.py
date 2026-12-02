import argparse
import asyncio
import json
from uuid import uuid4

from fastapi import HTTPException
from pydantic import ValidationError

from tests.manual_environment import isolated_app_database


async def check(language):
    from app import agent
    from app.localization import current_language, t
    from app.models import User

    token = current_language.set(language)
    result = {'language': language}
    original = agent.QuoteOutput.model_validate_json

    def inspect_validation(content, *args, **kwargs):
        try:
            return original(content, *args, **kwargs)
        except ValidationError as error:
            result['validation'] = [{'type': e['type'], 'loc': e['loc']} for e in error.errors()]
            result['output_length'] = len(content)
            result['synthetic_test_response'] = content[:3000]
            raise

    agent.QuoteOutput.model_validate_json = inspect_validation
    try:
        user = User(id=str(uuid4()), name='Isolated integration check', email='check@example.invalid',
                    password_hash='not-persisted', suspended=False)
        response = await agent.suggest_quote(agent.QuoteRequest(minutes=60,
            description='За час проверю клавиатурную навигацию небольшого сайта и составлю отчёт с найденными ошибками.'), user)
        result.update({'status': 200, 'quote': response})
    except HTTPException as error:
        result.update({'status': error.status_code, 'detail': t(error.detail)})
    finally:
        agent.QuoteOutput.model_validate_json = original
        current_language.reset(token)
    print(json.dumps(result, ensure_ascii=True))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Check a live quote with synthetic input; never persists any account')
    parser.add_argument('--language', choices=['en', 'kk', 'ru'], default='en')
    args = parser.parse_args()
    with isolated_app_database():
        asyncio.run(check(args.language))
