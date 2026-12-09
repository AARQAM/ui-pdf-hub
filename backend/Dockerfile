# ============================================================
# UI PDF Hub - Backend (FastAPI + LibreOffice + OCRmyPDF)
# Build : docker build -t ui-pdf-hub-backend .
# Run   : docker run -p 8000:8000 ui-pdf-hub-backend
# ============================================================
FROM python:3.12-slim

# Jangan buat file .pyc, dan tampilkan log Python langsung (tanpa buffer)
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    HOME=/home/app \
    PORT=8000

# Program sistem yang dipanggil backend:
# - libreoffice-*-nogui : konversi Word/Excel/PowerPoint ke PDF (tanpa GUI, lebih kecil)
# - tesseract-ocr + -ind/-eng : mesin OCR + bahasa Indonesia & Inggris
# - ghostscript : kompres PDF & PDF/A
# - qpdf : perbaikan struktur PDF (CLI, pikepdf sudah membawa library-nya)
# - pngquant, unpaper : optimasi gambar & pembersih hasil scan untuk OCRmyPDF
# - fonts-* : font pengganti Calibri/Cambria/Arial agar hasil Word->PDF rapi
RUN apt-get update && apt-get install -y --no-install-recommends \
        libreoffice-writer-nogui \
        libreoffice-calc-nogui \
        libreoffice-impress-nogui \
        tesseract-ocr \
        tesseract-ocr-ind \
        tesseract-ocr-eng \
        ghostscript \
        qpdf \
        pngquant \
        unpaper \
        fonts-dejavu \
        fonts-liberation \
        fonts-crosextra-carlito \
        fonts-crosextra-caladea \
        fonts-noto-core \
    && rm -rf /var/lib/apt/lists/*

# Jalankan sebagai user biasa (bukan root) agar lebih aman
RUN useradd --create-home --uid 1000 app
WORKDIR /app

# Copy requirements dulu supaya layer pip di-cache: kalau hanya kode yang berubah,
# build berikutnya tidak perlu install ulang semua library.
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY app ./app

USER app
EXPOSE 8000

# Render/Railway/Koyeb mengisi variabel PORT sendiri; default 8000.
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT} --proxy-headers --forwarded-allow-ips='*'"]
