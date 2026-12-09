# UI PDF Hub — Frontend

Next.js (App Router) + TypeScript + Tailwind CSS v4. Tahap ini hanya tampilan homepage (belum terhubung ke backend).

## Menjalankan

```bash
cd frontend
npm install
npm run dev
```

Buka http://localhost:3000.

## Deploy ke Vercel

Import repo, lalu isi **Root Directory** dengan `frontend`. Framework terdeteksi otomatis sebagai Next.js.

## Struktur

- `src/lib/features.ts` — daftar fitur dan kategori (sumber data kartu di homepage)
- `src/components/` — Navbar, Hero, FeatureGrid, HowItWorks, Benefits, Footer, ThemeToggle
- `src/app/globals.css` — token warna light/dark. Ganti aksen kuning di `--accent`.
