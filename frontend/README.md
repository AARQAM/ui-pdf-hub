# UI PDF Hub — Frontend

Next.js (App Router) + TypeScript + Tailwind CSS v4. Homepage + halaman untuk setiap alat (`/alat/<id>`) yang memanggil backend FastAPI.

## Prasyarat

- **Node.js 22.13 atau lebih baru** (pakai versi LTS terbaru). Batas ini datang dari `pdfjs-dist`; Next.js sendiri hanya butuh 18.18+. Cek dengan `node -v` dan `npm -v`.
- **Backend berjalan di `http://localhost:8000`** supaya alat bisa memproses file. Cara menjalankannya ada di [../backend/README.md](../backend/README.md). Tanpa backend, homepage tetap tampil tetapi halaman alat menampilkan "Server belum bisa dihubungi".

## Menjalankan

```bash
cd frontend
npm install
copy .env.example .env.local   # Windows (macOS/Linux: cp)
npm run dev
```

`NEXT_PUBLIC_API_URL` di `.env.local` berisi URL backend. Untuk lokal: `http://localhost:8000` (jalankan backend dulu).

Buka http://localhost:3000.

> Kalau mengubah `.env.local`, hentikan server (`Ctrl+C`) lalu jalankan `npm run dev` lagi. Next.js hanya membaca file env saat server mulai.

### Masuk di lokal

Halaman alat memakai `AuthGate`. Dengan pengaturan bawaan backend (`AUTH_REQUIRED=false` di `backend/.env.example`), akan muncul tombol **"Lanjutkan sebagai tamu"** sehingga kamu bisa mencoba alat tanpa login SSO UI. Kalau backend memakai `AUTH_REQUIRED=true`, hanya tombol "Masuk dengan SSO UI" yang muncul. Alur login lengkap ada di [../backend/docs/SSO.md](../backend/docs/SSO.md).

## Perintah npm

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server development di port 3000, refresh otomatis saat file disimpan |
| `npm run build` | Build produksi. Sekaligus memeriksa error TypeScript |
| `npm run start` | Menjalankan hasil build (jalankan `npm run build` dulu) |
| `npm run lint` | Belum bisa dipakai: ESLint belum dipasang di `devDependencies` dan belum ada file konfigurasinya |

`npm run dev` dan `npm run build` otomatis menjalankan `scripts/copy-pdfjs-assets.mjs` lebih dulu. Skrip itu menyalin file pendukung pdf.js dari `node_modules` ke `public/pdfjs/` (folder ini sengaja tidak di-commit). Karena itu `npm install` harus dijalankan lebih dulu.

## Variabel lingkungan

| Nama | Wajib | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Tidak | URL backend tanpa garis miring di akhir. Kalau kosong, dipakai `http://localhost:8000` |

## Halaman

| Alamat | Isi |
|---|---|
| `/` | Homepage: hero, grid alat per kategori, cara kerja, keunggulan |
| `/alat/<id>` | Halaman satu alat, misalnya `/alat/merge` |
| `/auth/callback` | Tujuan setelah login SSO UI, menyimpan token lalu mengarahkan ke halaman alat |

Alamat lain menampilkan halaman 404 (`src/app/not-found.tsx`).

## Deploy ke Vercel

Import repo, lalu isi **Root Directory** dengan `frontend`. Framework terdeteksi otomatis sebagai Next.js.

Tambahkan Environment Variable `NEXT_PUBLIC_API_URL` = URL backend di Render (misalnya `https://ui-pdf-hub-api.onrender.com`), lalu redeploy. Variabel `NEXT_PUBLIC_*` dibaca saat build, jadi setiap kali nilainya diubah harus redeploy.

## Struktur

- `src/lib/features.ts` — daftar fitur dan kategori (sumber data kartu di homepage)
- `src/lib/tools.ts` — konfigurasi tiap alat: endpoint backend dan opsi form
- `src/lib/api.ts` — pemanggil backend (upload dengan progress, download, pesan error)
- `src/app/alat/[id]/page.tsx` — halaman alat
- `src/app/icon.svg`, `src/app/apple-icon.png` — favicon dan ikon layar utama iOS (dikenali otomatis oleh Next.js)
- `src/app/not-found.tsx` — halaman 404
- `src/components/tool/` — Dropzone, form opsi, status server, hasil bandingkan, AuthGate (wajib login)
- `src/lib/auth.ts`, `src/lib/useAuth.ts`, `src/components/UserMenu.tsx`, `src/app/auth/callback/` — login SSO UI (lihat `backend/docs/SSO.md`)
- `src/components/` — Navbar, Hero, FeatureGrid, HowItWorks, Benefits, Footer, ThemeToggle
- `src/app/globals.css` — token warna light/dark. Ganti aksen kuning di `--accent`.

## Pemecahan masalah

| Gejala | Penyebab dan solusi |
|---|---|
| `npm is not recognized` | Node.js belum terpasang, atau VS Code belum dibuka ulang setelah install. Pasang Node.js LTS dari nodejs.org, tutup VS Code sepenuhnya, lalu buka lagi |
| `Could not read package.json` | Perintah dijalankan dari root repo. Masuk dulu dengan `cd frontend` |
| Peringatan `EBADENGINE` saat `npm install` | Versi Node terlalu lama untuk `pdfjs-dist` (butuh 22.13+). Perbarui Node.js ke versi LTS terbaru |
| Port 3000 sudah dipakai | `npm run dev -- -p 3001`, lalu buka http://localhost:3001. Tambahkan juga origin itu ke `CORS_ORIGINS` di `backend/.env` |
| "Server belum bisa dihubungi" di halaman alat | Backend belum jalan di alamat `NEXT_PUBLIC_API_URL`. Jalankan backend, lalu muat ulang |
| "Server sedang dinyalakan" | Normal untuk server gratis di Render: tidur setelah 15 menit tanpa pemakaian dan butuh sekitar 1 menit untuk menyala |
| Favicon lama masih muncul | Browser menyimpan favicon di cache. Muat ulang paksa dengan `Ctrl+Shift+R` |
| Tombol `npm` ditolak PowerShell ("running scripts is disabled") | Jalankan sekali `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, atau pakai Command Prompt |
