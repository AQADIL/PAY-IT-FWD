import argparse
import getpass
import os

from sqlalchemy import select

from .auth import hash_password
from .db import SessionLocal, initialize
from .models import User
from .schemas import Registration


def main():
    parser = argparse.ArgumentParser(description='Create an accountable local founder or moderator account')
    parser.add_argument('--name', required=True)
    parser.add_argument('--email', required=True)
    parser.add_argument('--role', choices=['founder', 'moderator'], default='founder')
    args = parser.parse_args()
    password = os.environ.get('BOOTSTRAP_PASSWORD') or getpass.getpass('Account password (10+ characters): ')
    validated = Registration(name=args.name, email=args.email, password=password, adult_confirmed=True)
    initialize()
    with SessionLocal.begin() as db:
        if db.scalar(select(User).where(User.email == validated.email)):
            raise SystemExit('Account already exists. Existing credentials and roles were preserved.')
        db.add(User(name=validated.name, email=validated.email, password_hash=hash_password(validated.password), role=args.role))
    print('Account created with zero FH. Community fund requires two distinct founder approvals.')


if __name__ == '__main__':
    main()
