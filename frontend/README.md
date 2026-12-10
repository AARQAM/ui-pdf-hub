# UI PDF Hub — Frontend

Next.js (App Router) + TypeScript + Tailwind CSS v4. Homepage + halaman untuk setiap alat (`/alat/<id>`) yang memanggil backend FastAPI.

## Menjalankan

```bash
cd frontend
npm install
copy .env.example .env.local   # Windows (macOS/Linux: cp)
npm run dev
```

`NEXT_PUBLIC_API_URL` di `.env.local` berisi URL backend. Untuk lokal: `http://localhost:8000` (jalankan backend dulu).

Buka http://localhost:3000.

## Deploy ke Vercel

Import repo, lalu isi **Root Directory** dengan `frontend`. Framework terdeteksi otomatis sebagai Next.js.

Tambahkan Environment Variable `NEXT_PUBLIC_API_URL` = URL backend di Render (misalnya `https://ui-pdf-hub-api.onrender.com`), lalu redeploy. Variabel `NEXT_PUBLIC_*` dibaca saat build, jadi setiap kali nilainya diubah harus redeploy.

## Struktur

- `src/lib/features.ts` — daftar fitur dan kategori (sumber data kartu di homepage)
- `src/lib/tools.ts` — konfigurasi tiap alat: endpoint backend dan opsi form
- `src/lib/api.ts` — pemanggil backend (upload dengan progress, download, pesan error)
- `src/app/alat/[id]/page.tsx` — halaman alat
- `src/components/tool/` — Dropzone, form opsi, status server, hasil bandingkan, AuthGate (wajib login)
- `src/lib/auth.ts`, `src/lib/useAuth.ts`, `src/components/UserMenu.tsx`, `src/app/auth/callback/` — login SSO UI (lihat `backend/docs/SSO.md`)
- `src/components/` — Navbar, Hero, FeatureGrid, HowItWorks, Benefits, Footer, ThemeToggle
- `src/app/globals.css` — token warna light/dark. Ganti aksen kuning di `--accent`.
