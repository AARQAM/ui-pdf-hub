# Panduan Deploy: Frontend di Vercel, Backend di Render

## Kenapa backend tidak di Vercel?

Vercel sangat bagus untuk frontend (React/Next.js/Vite), tetapi fungsi Python di Vercel adalah *serverless function*:
- tidak bisa memasang program sistem seperti LibreOffice, Tesseract, dan Ghostscript,
- tidak menjalankan image Docker,
- ukuran body request dibatasi (sekitar 4,5 MB), padahal file PDF mahasiswa sering lebih besar,
- waktu eksekusi dibatasi, sedangkan OCR dan konversi Office bisa butuh puluhan detik.

Jadi arsitekturnya:

```
Browser user
   │
   ├──► Vercel (frontend, gratis)          https://ui-pdf-hub.vercel.app
   │
   └──► Render (backend Docker, gratis)    https://ui-pdf-hub-api.onrender.com
          FastAPI + LibreOffice + OCRmyPDF + Ghostscript + qpdf
```

Frontend memanggil backend langsung lewat `fetch`. Backend mengizinkan domain Vercel lewat CORS.

## Pilihan hosting backend (dicek Desember 2026)

| Host | Gratis? | RAM | Catatan |
|---|---|---|---|
| **Render** (rekomendasi) | Ya, tanpa kartu kredit | 512 MB | Tidur setelah 15 menit tanpa request, bangun sekitar 1 menit. 750 jam/bulan |
| Railway | $5 kredit trial, lalu $1/bulan | 0,5 GB | Kredit cepat habis kalau jalan terus |
| Koyeb | Ya, 1 service | 512 MB, 0,1 vCPU | Butuh kartu kredit (hold $29) |
| Fly.io | Butuh kartu untuk allowance $5 | 256 MB terkecil | Terlalu kecil untuk LibreOffice |
| Google Cloud Run | Free tier besar, RAM bisa sampai 2 GB+ | bisa diatur | Butuh kartu kredit dan billing account |
| Hugging Face Spaces | Docker Spaces sekarang butuh PRO | | Tidak lagi gratis untuk Docker |

Render dipilih karena gratis tanpa kartu, mendukung Docker, dan region Singapura dekat dengan Indonesia. Kekurangannya: RAM 512 MB, jadi backend diatur untuk menjalankan satu proses berat dalam satu waktu (`HEAVY_CONCURRENCY=1`). File PowerPoint yang sangat besar atau OCR puluhan halaman bisa lambat. Kalau suatu saat RAM kurang, pindah ke Google Cloud Run (Dockerfile yang sama bisa dipakai).

## Langkah 1: Deploy backend ke Render

1. Pastikan semua milestone sudah di-push ke GitHub.
2. Daftar di https://render.com pakai akun GitHub.
3. Dashboard > **New** > **Blueprint** > pilih repo `ui-pdf-hub`. Render membaca `render.yaml`.
   - Alternatif manual: **New** > **Web Service** > pilih repo > Language: **Docker** > Root Directory: `backend` > Instance type: **Free** > Region: **Singapore**.
4. Tunggu build pertama (10 sampai 15 menit, karena LibreOffice cukup besar).
5. Buka `https://<nama-service>.onrender.com/api/health`. Semua nilai di `tools` harus `true`.
6. Buka `https://<nama-service>.onrender.com/docs` untuk mencoba endpoint langsung.

## Langkah 2: Environment variable backend (Render > service > Environment)

| Nama | Contoh | Fungsi |
|---|---|---|
| `CORS_ORIGINS` | `https://ui-pdf-hub.vercel.app,http://localhost:5173` | Domain frontend yang diizinkan. Tanpa garis miring di akhir |
| `CORS_ORIGIN_REGEX` | `https://ui-pdf-hub-.*\.vercel\.app` | Opsional, untuk URL preview Vercel |
| `MAX_UPLOAD_MB` | `25` | Batas ukuran file |
| `HEAVY_CONCURRENCY` | `1` | Jumlah proses berat bersamaan |
| `SUBPROCESS_TIMEOUT` | `180` | Batas waktu proses eksternal (detik) |

Setelah mengubah env, Render otomatis restart.

## Langkah 3: Frontend di Vercel (bagian temanmu)

1. Vercel > **Add New** > **Project** > import repo `ui-pdf-hub`.
2. **Root Directory**: `frontend`.
3. Environment Variables:
   - Vite: `VITE_API_URL=https://<nama-service>.onrender.com`
   - Next.js: `NEXT_PUBLIC_API_URL=https://<nama-service>.onrender.com`
4. Deploy. Salin domain akhirnya (misalnya `https://ui-pdf-hub.vercel.app`) ke `CORS_ORIGINS` di Render.

## Langkah 4: Cek CORS

Buka website Vercel, buka DevTools (F12) > Console. Kalau muncul error "blocked by CORS policy", berarti domain di `CORS_ORIGINS` belum sama persis (cek `https`, tanpa `/` di akhir).

## Tips sebelum rekam video demo

- Server gratis Render tidur setelah 15 menit. Sekitar 2 menit sebelum merekam, buka `/api/health` supaya server sudah bangun.
- Lakukan sekali konversi Office ke PDF sebelum merekam, supaya LibreOffice sudah "hangat".
- Siapkan file contoh kecil: PDF tugas 3 sampai 5 halaman, foto dokumen dari HP, file .docx dan .pptx, PDF hasil scan untuk OCR.

## Menjalankan backend di laptop

Dengan Docker (paling mirip server, semua fitur jalan):
```bash
cd backend
docker compose up --build
```

Tanpa Docker (cepat untuk coding; OCR, Office, kompres, dan PDF/A akan error 503 kecuali programnya kamu pasang sendiri):
```bash
cd backend
.venv\Scripts\Activate.ps1      # Windows
uvicorn app.main:app --reload
```
