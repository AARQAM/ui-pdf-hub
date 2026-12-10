# Login SSO UI (semua pemilik akun UI)

## Kenapa tidak memakai salah satu dari empat repo itu langsung?

| Repo | Bahasa | Cocok? |
|---|---|---|
| febriliankr/sso-ui | Go | Tidak, backend kita Python |
| ristekoss/SSO | PHP | Tidak |
| RistekCSUI/django-sso-ui | Python, tapi khusus Django (dan `django.utils.six` sudah dihapus di Django modern) | Tidak bisa dipakai di FastAPI |
| rkkautsar/sso-ui | Node.js/Express | Tidak, frontend Next.js kita tidak punya server Express |

Keempatnya memakai cara yang sama: protokol **CAS 2.0** ke `https://sso.ui.ac.id/cas2`. Jadi aku menulis ulang alurnya untuk FastAPI dengan mengikuti `django-sso-ui` (sama-sama Python, dari RISTEK). Data kode organisasi untuk nama fakultas dan prodi (`app/data/org_codes.json`) diambil dari `ristekoss/SSO`. Semua repo itu berlisensi MIT.

## Alur login

```mermaid
sequenceDiagram
    participant B as Browser
    participant F as Frontend (Vercel)
    participant A as Backend (Render)
    participant S as SSO UI (CAS)
    B->>F: Klik "Masuk SSO UI"
    F->>A: GET /api/auth/login?next=/alat/merge
    A->>B: Redirect ke sso.ui.ac.id/cas2/login?service=...
    B->>S: Isi username & password UI
    S->>A: Redirect GET /api/auth/callback?ticket=ST-...
    A->>S: GET /cas2/serviceValidate?ticket=...&service=... (server ke server)
    S->>A: XML: username, nama, npm, peran_user, kd_org
    A->>A: Cek akun valid (dan peran, kalau dibatasi), buat JWT
    A->>F: Redirect ke /auth/callback#token=...&next=/alat/merge
    F->>F: Simpan token, buka /alat/merge
    F->>A: POST /api/merge + header Authorization: Bearer <token>
```

Poin penting untuk video:
- **Password tidak pernah lewat server kita.** User mengetik password di halaman resmi SSO UI.
- **Ticket hanya sekali pakai** dan ditukar langsung antar server, jadi tidak bisa dipalsukan dari browser.
- **Semua akun UI yang valid** boleh masuk (mahasiswa, dosen, staf). Kalau suatu saat ingin khusus mahasiswa, cukup ubah env `SSO_ALLOWED_ROLES=mahasiswa` tanpa mengubah kode.
- **JWT**: token bertanda tangan digital yang berlaku 12 jam. Backend cukup memeriksa tanda tangannya, tanpa database session.
- **Keamanan**: XML dibaca dengan `defusedxml`, parameter `next` dicek supaya tidak bisa dipakai untuk *open redirect*, dan token dikirim lewat `#fragment` supaya tidak tercatat di log server.

## Endpoint

| Endpoint | Fungsi |
|---|---|
| `GET /api/auth/login?next=/alat/merge` | Mulai login (frontend cukup mengarahkan browser ke sini) |
| `GET /api/auth/callback` | Dipanggil SSO UI, jangan dipanggil manual |
| `GET /api/auth/me` | Data user. Header `Authorization: Bearer <token>`. 401 kalau belum login |
| `GET /api/auth/logout?next=/` | Keluar juga dari SSO UI (opsional) |
| `GET /api/health` | Sekarang juga berisi `auth_required` |

Kalau `AUTH_REQUIRED=true`, semua endpoint alat (`/api/merge`, `/api/compress`, dll.) membalas **401** tanpa token yang valid. `/api/health`, `/api/features`, dan `/api/auth/*` tetap terbuka.

## Environment variable backend

| Nama | Lokal | Render |
|---|---|---|
| `AUTH_REQUIRED` | `false` (supaya mudah develop) atau `true` untuk mencoba login | `true` |
| `FRONTEND_URL` | `http://localhost:3000` | `https://ui-pdf-hub.vercel.app` |
| `PUBLIC_API_URL` | `http://localhost:8000` | `https://<nama-service>.onrender.com` |
| `JWT_SECRET` | teks acak | dibuat otomatis oleh `render.yaml` (`generateValue`) |
| `SSO_ALLOWED_ROLES` | `*` (semua akun UI) | `*` |

Buat teks acak untuk `JWT_SECRET`:
```powershell
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

## Mencoba di laptop

1. Di `backend\.env` isi `AUTH_REQUIRED=true` dan `JWT_SECRET=<teks acak>`. Kalau tidak pakai Docker, set env di PowerShell sebelum `uvicorn`:
   ```powershell
   $env:AUTH_REQUIRED="true"; $env:JWT_SECRET="isi-teks-acak"
   uvicorn app.main:app --reload
   ```
2. Jalankan frontend (`npm run dev`), buka http://localhost:3000/alat/merge, lalu klik **Masuk dengan SSO UI**.
3. Login dengan akun UI-mu. Kalau berhasil, kamu kembali ke halaman alat dan nama serta NPM-mu muncul di navbar.

## Yang belum bisa dipastikan

Server pengembang (tempat kode ini ditulis) tidak bisa mengakses `sso.ui.ac.id`, jadi alur ini diuji dengan **server CAS tiruan** yang meniru format balasan SSO UI. Test otomatis ada di `tests/test_auth.py`. Uji coba dengan SSO UI asli harus kamu lakukan sendiri:

- Kalau SSO UI menolak dengan pesan semacam "service tidak terdaftar" atau "unauthorized service", berarti aplikasi harus didaftarkan dulu ke DSTI UI. Sementara itu, set `AUTH_REQUIRED=false` supaya website tetap bisa dipakai.
- Kalau login berhasil tapi muncul "tidak diizinkan", pastikan env `SSO_ALLOWED_ROLES` di Render bernilai `*`.
