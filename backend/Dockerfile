FROM python:3.13-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY backend/requirements.lock.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt && useradd --create-home app
COPY backend/app ./app
RUN mkdir /app/data && chown -R app:app /app
USER app
CMD ["python", "-m", "app.serve"]
