import logging
import os
import time

from .db import SessionLocal, initialize
from .services import process_due


def main():
    initialize()
    interval = max(5, int(os.environ.get('WORKER_INTERVAL_SECONDS', '30')))
    logging.basicConfig(level=logging.INFO)
    while True:
        try:
            with SessionLocal() as db:
                count = process_due(db)
                if count:
                    logging.info('Processed %s due bookings', count)
        except Exception:
            logging.exception('Worker cycle failed; pending records remain in database')
        time.sleep(interval)


if __name__ == '__main__':
    main()
