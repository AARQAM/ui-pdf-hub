# UI PDF Hub

Kumpulan alat PDF gratis untuk mahasiswa Universitas Indonesia: gabung, pisah, kompres, OCR, Word ke PDF, watermark, sensor, kunci, dan lainnya. Terinspirasi dari layanan PDF online, tetapi dibuat khusus untuk kebutuhan tugas kuliah, tanpa menyimpan file user.

![Backend CI](https://github.com/AARQAM/ui-pdf-hub/actions/workflows/backend-ci.yml/badge.svg)

## Tim

| Nama | NPM | Peran |
|---|---|---|
| Andi Arqam Mujahid | 2606748055 | Backend (Python/FastAPI), Docker, deployment |
| Vincenzo Leon Simatupang | 2606806194 | Frontend, desain UI/UX |

## Arsitektur singkat

- `frontend/`: website, di-deploy ke Vercel
- `backend/`: API Python FastAPI di dalam Docker (LibreOffice, OCRmyPDF, Tesseract, Ghostscript, qpdf), di-deploy ke Render

Penjelasan lengkap: [backend/docs/KONSEP.md](backend/docs/KONSEP.md)

## Menjalankan di lokal

Jalankan backend dan frontend di dua terminal terpisah.

1. **Backend** (http://localhost:8000): ikuti [backend/README.md](backend/README.md).
2. **Frontend** (http://localhost:3000): ikuti [frontend/README.md](frontend/README.md). Singkatnya:
   ```bash
   cd frontend
   npm install
   copy .env.example .env.local   # Windows (macOS/Linux: cp)
   npm run dev
   ```
   Butuh Node.js 22.13 atau lebih baru.

Perintah `npm` dijalankan dari dalam folder `frontend/`, bukan dari root repo.

## Demo

- Website: https://ui-pdf-hub.vercel.app (soon)
- API docs: https://ui-pdf-hub-api.onrender.com/docs (soon)
- Video: <TBA>