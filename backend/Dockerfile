# Estágio 1: instala as dependências em um ambiente virtual isolado
FROM python:3.12-slim AS builder

WORKDIR /app
RUN python -m venv /opt/venv
COPY requirements.txt .
RUN /opt/venv/bin/pip install --no-cache-dir -r requirements.txt

# Estágio 2: imagem final, só com o necessário para executar
FROM python:3.12-slim

ENV PATH="/opt/venv/bin:$PATH" \
	PYTHONDONTWRITEBYTECODE=1 \
	PYTHONUNBUFFERED=1

WORKDIR /app
RUN useradd --system --no-create-home appuser

COPY --from=builder /opt/venv /opt/venv
COPY alembic.ini .
COPY alembic ./alembic
COPY app ./app

USER appuser
EXPOSE 8000

# Plataformas de hospedagem costumam informar a porta na variável PORT
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers ${WEB_CONCURRENCY:-2}"]
