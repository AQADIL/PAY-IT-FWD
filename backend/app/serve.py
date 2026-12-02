import os

import uvicorn


if __name__ == '__main__':
    uvicorn.run('app.main:app', host=os.environ['BACKEND_HOST'], port=int(os.environ['BACKEND_PORT']),
                proxy_headers=True, forwarded_allow_ips=os.environ.get('TRUSTED_PROXIES', '127.0.0.1'))
