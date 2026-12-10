# Panduan Git: dari repo kosong sampai backend selesai

Kamu yang menjalankan semua perintah ini sendiri.

## Struktur repo (monorepo)

Satu repo publik untuk seluruh tim, supaya commit kamu DAN temanmu terlihat di satu tempat (syarat tugas: semua anggota commit).

```
ui-pdf-hub/                 <- root repo GitHub
├── README.md
├── render.yaml             <- konfigurasi deploy backend (Render)
├── .github/workflows/
│   └── backend-ci.yml      <- test otomatis setiap push
├── backend/                <- bagian kamu (Python/FastAPI)
│   ├── app/ ...
│   ├── tests/ ...
│   ├── docs/ ...
│   └── Dockerfile ...
└── frontend/               <- bagian temanmu (di-deploy ke Vercel)
```

Kalau temanmu sudah terlanjur membuat repo frontend sendiri, tetap bisa: pakai dua repo, dan isi folder `backend/` ini menjadi root repo backend (hapus awalan `backend/` di semua path dan di `render.yaml`).

## Persiapan sekali saja

1. Install [Git](https://git-scm.com/downloads), [Python 3.12](https://www.python.org/downloads/), [VS Code](https://code.visualstudio.com/), dan [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2. Atur identitas Git (pakai email yang sama dengan akun GitHub supaya commit terhitung):
   ```bash
   git config --global user.name "Nama Kamu"
   git config --global user.email "email-github-kamu@example.com"
   ```
3. Buat repo di https://github.com/new
   - Repository name: `ui-pdf-hub`
   - Visibility: **Public**
   - JANGAN centang "Add a README" (kita buat sendiri)
4. Undang temanmu: repo > Settings > Collaborators > Add people.
5. Clone ke laptop:
   ```bash
   git clone https://github.com/<username-kamu>/ui-pdf-hub.git
   cd ui-pdf-hub
   ```

Semua path di bawah relatif terhadap folder `ui-pdf-hub/`. Cara paling gampang: buka folder ini di VS Code, buat file/folder sesuai path, lalu copy-paste isinya dari file yang kuberikan.

## Cara kerja tiap milestone

```bash
git pull                         # ambil perubahan temanmu dulu
# ... buat/copy file milestone ...
git add <file-file milestone>
git commit -m "<pesan commit>"
git push
```

Format pesan commit memakai gaya [Conventional Commits](https://www.conventionalcommits.org/): `feat:` fitur baru, `chore:` setup, `test:` test, `docs:` dokumentasi, `ci:` otomatisasi, `build:` Docker/deploy.

---

## Milestone 0: Inisialisasi proyek

File:
- `README.md` (root)
- `backend/.gitignore`
- `backend/README.md`
- `backend/requirements.txt`
- `backend/requirements-dev.txt`
- `backend/pyproject.toml`
- `backend/.env.example`

```bash
git add README.md backend/.gitignore backend/README.md backend/requirements.txt backend/requirements-dev.txt backend/pyproject.toml backend/.env.example
git commit -m "chore: inisialisasi proyek UI PDF Hub dan backend"
git push
```

Lalu siapkan virtual environment (sekali saja):
```bash
cd backend
python -m venv .venv
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements-dev.txt
cd ..
```

## Milestone 1: Fondasi API (config, util, health check)

File:
- `backend/app/__init__.py` (file kosong)
- `backend/app/config.py`
- `backend/app/main.py`
- `backend/app/utils/__init__.py` (kosong)
- `backend/app/utils/errors.py`
- `backend/app/utils/files.py`
- `backend/app/utils/pages.py`
- `backend/app/utils/runner.py`
- `backend/app/services/__init__.py` (kosong)
- `backend/app/services/common.py`
- `backend/app/routers/__init__.py` (kosong)
- `backend/app/routers/info.py`
- `backend/tests/__init__.py` (kosong)
- `backend/tests/conftest.py`
- `backend/tests/test_pages.py`

PENTING: di milestone ini router lain belum ada. Di `backend/app/main.py`, ubah sementara dua baris ini:
```python
from app.routers import info
...
for module in (info,):
```
Setiap milestone berikutnya, tambahkan nama router barunya ke dua baris tersebut. Di Milestone 7 isinya kembali seperti file aslinya:
```python
from app.routers import compare, convert, edit, info, optimize, organize, security
...
for module in (info, organize, convert, edit, security, optimize, compare):
```

Coba jalankan:
```bash
cd backend
uvicorn app.main:app --reload
# buka http://localhost:8000/docs lalu coba GET /api/health
pytest -v
cd ..
```

```bash
git add backend/app backend/tests
git commit -m "feat: fondasi FastAPI, konfigurasi, util file sementara, dan health check"
git push
```

## Milestone 2: Atur PDF (gabung, pisah, atur halaman, putar, crop)

File:
- `backend/app/services/organize.py`
- `backend/app/routers/organize.py`
- edit `backend/app/main.py`: tambahkan `organize`

```bash
git add backend/app/services/organize.py backend/app/routers/organize.py backend/app/main.py
git commit -m "feat: fitur gabung, pisah, atur halaman, putar, dan crop PDF"
git push
```

## Milestone 3: Konversi (gambar ke PDF, PDF ke JPG, Office ke PDF)

File:
- `backend/app/services/convert.py`
- `backend/app/routers/convert.py`
- edit `backend/app/main.py`: tambahkan `convert`

```bash
git add backend/app/services/convert.py backend/app/routers/convert.py backend/app/main.py
git commit -m "feat: konversi gambar ke PDF, PDF ke JPG, dan Office ke PDF via LibreOffice"
git push
```

## Milestone 4: Edit (nomor halaman, watermark, sensor, tanda tangan)

File:
- `backend/app/services/edit.py`
- `backend/app/routers/edit.py`
- edit `backend/app/main.py`: tambahkan `edit`

```bash
git add backend/app/services/edit.py backend/app/routers/edit.py backend/app/main.py
git commit -m "feat: nomor halaman, watermark, sensor permanen, dan tanda tangan gambar"
git push
```

## Milestone 5: Keamanan (kunci, buka kunci)

File:
- `backend/app/services/security.py`
- `backend/app/routers/security.py`
- edit `backend/app/main.py`: tambahkan `security`

```bash
git add backend/app/services/security.py backend/app/routers/security.py backend/app/main.py
git commit -m "feat: kunci PDF dengan AES-256 dan buka kunci PDF"
git push
```

## Milestone 6: Optimasi (kompres, OCR, PDF/A, perbaiki)

File:
- `backend/app/services/optimize.py`
- `backend/app/routers/optimize.py`
- edit `backend/app/main.py`: tambahkan `optimize`

```bash
git add backend/app/services/optimize.py backend/app/routers/optimize.py backend/app/main.py
git commit -m "feat: kompres PDF, OCR dengan OCRmyPDF, konversi PDF/A, dan perbaikan PDF"
git push
```

## Milestone 7: Bandingkan PDF

File:
- `backend/app/services/compare.py`
- `backend/app/routers/compare.py`
- `backend/app/main.py` sekarang sama persis dengan file aslinya

```bash
git add backend/app/services/compare.py backend/app/routers/compare.py backend/app/main.py
git commit -m "feat: bandingkan teks dua PDF dengan diff sederhana"
git push
```

## Milestone 8: Test otomatis + CI GitHub Actions

File:
- `backend/tests/test_api.py`
- `.github/workflows/backend-ci.yml`

```bash
cd backend && pytest -v && ruff check . && cd ..
git add backend/tests/test_api.py .github/workflows/backend-ci.yml
git commit -m "test: test semua endpoint dan CI GitHub Actions"
git push
```

Buka tab **Actions** di GitHub. Kalau centang hijau, semua test lulus di server GitHub (lengkap dengan LibreOffice, Tesseract, Ghostscript). Ini bagus untuk ditunjukkan di video.

## Milestone 9: Docker

File:
- `backend/Dockerfile`
- `backend/.dockerignore`
- `backend/docker-compose.yml`

Coba di laptop (Docker Desktop harus menyala):
```bash
cd backend
docker compose up --build
# buka http://localhost:8000/docs, coba OCR dan Office ke PDF
cd ..
```

```bash
git add backend/Dockerfile backend/.dockerignore backend/docker-compose.yml
git commit -m "build: Dockerfile dengan LibreOffice, OCRmyPDF, Tesseract (ind), qpdf, dan Ghostscript"
git push
```

## Milestone 10: Deploy + dokumentasi

File:
- `render.yaml`
- `backend/docs/API.md`
- `backend/docs/DEPLOY.md`
- `backend/docs/KONSEP.md`
- `backend/docs/PANDUAN_GIT.md`

```bash
git add render.yaml backend/docs
git commit -m "docs: kontrak API, panduan deploy, dan penjelasan arsitektur"
git push
```

Ikuti `backend/docs/DEPLOY.md` untuk deploy ke Render dan menghubungkan ke Vercel.

## Milestone 11: Sambungkan dengan frontend (setelah URL backend jadi)

Biasanya cuma mengubah env:
- di Render: `CORS_ORIGINS` diisi URL Vercel yang asli
- di Vercel: `VITE_API_URL` atau `NEXT_PUBLIC_API_URL` diisi URL Render

Kalau ada perubahan kode:
```bash
git add <file yang berubah>
git commit -m "fix: sesuaikan CORS dengan domain Vercel produksi"
git push
```

---

## Tips kerja tim

- Selalu `git pull` sebelum mulai kerja supaya tidak bentrok dengan temanmu.
- Kamu hanya mengubah `backend/`, temanmu hanya `frontend/`. Dengan begitu konflik hampir tidak mungkin terjadi.
- Kalau mau lebih rapi: buat branch per fitur (`git switch -c feat/ocr`), push, lalu buat Pull Request di GitHub dan minta temanmu review. Ini juga menunjukkan kolaborasi di video.
- Jangan pernah commit file `.env` (sudah dicegah oleh `.gitignore`).
- Kalau salah commit tapi belum push: `git reset --soft HEAD~1` lalu ulangi.
