# ================
# FreightAI Backend (FastAPI)
# CPU build with system deps for OCR/PDF
# ================
FROM python:3.11-slim AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=on \
    PIP_NO_CACHE_DIR=off \
    POETRY_VIRTUALENVS_CREATE=false

WORKDIR /app

# System deps for OCR + PDF
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    tesseract-ocr \
    libtesseract-dev \
    poppler-utils \
    libgl1 \
    git \
    && rm -rf /var/lib/apt/lists/*

# Python deps first (better caching)
COPY backend/requirements.txt ./requirements.txt
RUN pip install --upgrade pip && pip install -r requirements.txt

# App code
COPY backend /app

# Model caches (optional, writable)
RUN mkdir -p /root/.cache/huggingface /root/.cache/torch

# Create a non-root user for security
RUN useradd -ms /bin/bash appuser && chown -R appuser:appuser /app /root/.cache
USER appuser

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
