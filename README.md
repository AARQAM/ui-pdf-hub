<div align="center">

<img src="docs/assets/banner.png" alt="UI PDF Hub: semua kebutuhan PDF civitas UI, beres dalam hitungan detik" width="100%">

<p>
  <a href="https://ui-pdf-hub.vercel.app"><b>Buka Website</b></a> ·
  <a href="https://ui-pdf-hub-api.onrender.com/docs"><b>Dokumentasi API</b></a> ·
  <a href="#-video-demo"><b>Video Demo</b></a> ·
  <a href="#-cara-menjalankan"><b>Cara Menjalankan</b></a>
</p>

<p>
  <a href="https://github.com/AARQAM/ui-pdf-hub/actions/workflows/backend-ci.yml"><img src="https://github.com/AARQAM/ui-pdf-hub/actions/workflows/backend-ci.yml/badge.svg" alt="Backend CI"></a>
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white" alt="Python 3.12">
  <img src="https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white" alt="Docker">
  <img src="https://img.shields.io/badge/Next.js_15-000000?logo=nextdotjs&logoColor=white" alt="Next.js 15">
  <img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
</p>

</div>

**UI PDF Hub** adalah website berisi 19 alat PDF gratis untuk civitas akademika Universitas Indonesia: gabung, pisah, kompres, OCR bahasa Indonesia, Word ke PDF, tanda tangan, sensor data pribadi, kunci password, dan lainnya. Masuk dengan akun SSO UI, lihat preview sebelum mengunduh, dan file langsung dihapus dari server setelah diproses.

Proyek kelompok mata kuliah **Dasar-Dasar Pemrograman**, Fakultas Ilmu Komputer UI.

## 📑 Daftar Isi

- [Latar belakang](#-latar-belakang)
- [Video demo](#-video-demo)
- [Tampilan](#-tampilan)
- [Fitur](#-fitur)
- [Apa bedanya dengan alat PDF online lain?](#-apa-bedanya-dengan-alat-pdf-online-lain)
- [Teknologi dan alasan memilihnya](#-teknologi-dan-alasan-memilihnya)
- [Arsitektur](#%EF%B8%8F-arsitektur)
- [Struktur folder](#-struktur-folder)
- [Cara menjalankan](#-cara-menjalankan)
- [Pengujian](#-pengujian)
- [Validasi input dan penanganan error](#%EF%B8%8F-validasi-input-dan-penanganan-error)
- [Pengelolaan data dan privasi](#-pengelolaan-data-dan-privasi)
- [Tim](#-tim)
- [Dokumentasi lanjutan](#-dokumentasi-lanjutan)

## 🎯 Latar belakang

Kami menyurvei 12 mahasiswa UI dari 5 fakultas dan mewawancarai 2 mahasiswa Fasilkom pada Desember 2026. Hasilnya:

- **Semua responden (12 dari 12)** mengolah PDF minimal beberapa kali seminggu, semuanya memakai situs PDF online seperti iLovePDF, dan semuanya pernah mengalami minimal satu kendala.
- **Privasi adalah kendala terbanyak.** 7 dari 12 khawatir dokumen pribadi seperti KTM, transkrip, atau KK diunggah ke server luar, dan 8 dari 12 sering ragu mengunggah dokumen pribadi (skor 4 atau 5 dari 5).
- **Alat gratis penuh batasan.** 5 dari 12 terhalang fitur berbayar atau watermark, 4 dari 12 dibatasi jumlah proses per hari, dan 4 dari 12 terganggu iklan.
- **Solusi tambal sulam.** Narasumber kami memecah pekerjaan ke beberapa aplikasi karena batas ukuran file, atau memakai Google Drive karena lebih dipercaya lalu harus membersihkan file secara manual.

<p align="center"><img src="docs/assets/survei-kendala.png" alt="Grafik kendala yang pernah dialami responden survei" width="85%"></p>

> "Gua pernah ragu buat nge-upload KTM, KTP sama KK ke situs PDF... gua takut diserang hacker atau apa gitu." (Farrel, Fasilkom)

Setelah membaca gambaran singkat aplikasi, 11 dari 12 responden tertarik memakai UI PDF Hub (skor 4 atau 5). Survei ini masih awal: respondennya 12 mahasiswa S1 dan Vokasi, setengahnya dari Fasilkom.

**Solusinya:** satu website khusus civitas UI yang gratis, tanpa iklan, memakai login SSO UI, dan tidak menyimpan file pengguna.

## 🎬 Video demo

<p align="center">
  <a href="https://youtu.be/LjvQgwg43ag"><img src="https://img.youtube.com/vi/LjvQgwg43ag/hqdefault.jpg" alt="Tonton video demo UI PDF Hub di YouTube" width="80%"></a>
  <br><sub>Klik gambar untuk menonton video demo (sekitar 13 menit)</sub>
</p>

| | Tautan |
|---|---|
| Video presentasi (YouTube) | https://youtu.be/LjvQgwg43ag |
| Website | https://ui-pdf-hub.vercel.app |
| Dokumentasi API interaktif | https://ui-pdf-hub-api.onrender.com/docs |

> [!NOTE]
> Backend memakai Render versi gratis yang tidur setelah 15 menit tanpa pengunjung. Jika proses pertama terasa lama, tunggu sekitar satu menit sampai server bangun.

## 📸 Tampilan

<table>
  <tr>
    <td width="68%"><img src="docs/assets/beranda.jpg" alt="Halaman beranda"><p align="center"><sub>Beranda dengan 19 alat</sub></p></td>
    <td rowspan="2" width="32%"><img src="docs/assets/tampilan-hp.jpg" alt="Tampilan di HP: area crop digeser dengan jari"><p align="center"><sub>Responsif di HP: area crop digeser dengan jari</sub></p></td>
  </tr>
  <tr>
    <td><img src="docs/assets/preview-langsung.jpg" alt="Preview langsung tanda tangan"><p align="center"><sub>Preview langsung: geser tanda tangan ke posisinya</sub></p></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/assets/preview-hasil.jpg" alt="Preview hasil sebelum diunduh"><p align="center"><sub>Preview hasil sebelum diunduh</sub></p></td>
  </tr>
</table>

## ✨ Fitur

| Kategori | Alat |
|---|---|
| 🗂️ **Atur** | Gabung PDF · Pisah PDF · Atur Halaman · Putar PDF · Crop PDF |
| ⚡ **Optimasi** | Kompres PDF (3 tingkat) · OCR PDF (bahasa Indonesia dan Inggris) · PDF ke PDF/A · Perbaiki PDF |
| 🔄 **Konversi** | Gambar ke PDF · PDF ke JPG · Word, Excel, dan PowerPoint ke PDF |
| ✏️ **Edit** | Nomor Halaman · Watermark teks atau logo · Sensor PDF permanen · Tanda Tangan |
| 🔒 **Keamanan** | Kunci PDF (AES-256) · Buka Kunci PDF |
| 🔍 **Bandingkan** | Bandingkan teks dua versi PDF |

Fitur pendukung yang membuat alat-alat di atas saling terhubung:

- **Login SSO UI**, dengan mode tamu untuk demo publik (dibatasi 30 proses per jam per IP).
- **Preview langsung** untuk Tanda Tangan, Crop, Watermark, dan Nomor Halaman. Kotak bisa digeser dengan mouse, jari, atau keyboard.
- **Preview hasil** sebelum mengunduh: halaman PDF, gambar, sampai isi file ZIP.
- **Progress upload**, tombol batal, mode gelap, dan tampilan yang menyesuaikan HP, tablet, maupun desktop.
- **Ringan di perangkat RAM kecil**: resolusi preview menyesuaikan kemampuan perangkat.

## 💡 Apa bedanya dengan alat PDF online lain?

| | Alat PDF online pada umumnya | **UI PDF Hub** |
|---|---|---|
| Biaya dan iklan | Gratis dengan batasan, sering ada iklan | ✅ Gratis dan tanpa iklan |
| Penyimpanan file | Kebijakan berbeda-beda tiap layanan | ✅ Dihapus otomatis setelah diproses |
| Akun | Perlu akun terpisah untuk fitur lengkap | ✅ Akun SSO UI yang sudah dimiliki |
| OCR bahasa Indonesia | Tidak selalu tersedia | ✅ Tesseract `ind+eng` |
| Sensor data pribadi | Sering hanya kotak hitam di atas teks | ✅ Teks benar-benar dihapus dari file |
| Preview sebelum unduh | Jarang | ✅ Preview langsung dan preview hasil |
| Kode sumber | Umumnya tertutup | ✅ Terbuka di repo ini |

## 🧰 Teknologi dan alasan memilihnya

Semua teknologi berikut berada di luar materi kelas dan dipakai langsung di fungsi inti aplikasi.

| Teknologi | Dipakai untuk | Alasan dipilih | Letak di kode |
|---|---|---|---|
| **FastAPI** | REST API untuk semua alat | Async sehingga banyak upload bisa ditangani bersamaan, validasi form otomatis, dan dokumentasi `/docs` dibuat otomatis | [`main.py`](backend/app/main.py), [`routers/`](backend/app/routers) |
| **PyMuPDF** | Watermark, nomor halaman, tanda tangan, sensor, crop, PDF ke JPG, bandingkan | Cepat, bisa membaca sekaligus menulis PDF, dan mendukung redaksi yang benar-benar menghapus teks | [`services/edit.py`](backend/app/services/edit.py), [`services/convert.py`](backend/app/services/convert.py) |
| **pikepdf** (qpdf) | Gabung, pisah, putar, kunci AES-256, buka kunci, perbaiki | Mengubah struktur PDF tanpa merusak isi halaman | [`services/organize.py`](backend/app/services/organize.py), [`services/security.py`](backend/app/services/security.py) |
| **OCRmyPDF + Tesseract** | OCR dan konversi PDF/A | OCR open source yang mendukung bahasa Indonesia | [`services/optimize.py`](backend/app/services/optimize.py) |
| **Ghostscript** | Kompres PDF | Menurunkan resolusi gambar di dalam PDF dengan tiga tingkat kualitas | [`services/optimize.py`](backend/app/services/optimize.py) |
| **LibreOffice headless** | Word, Excel, PowerPoint ke PDF | Konverter Office gratis yang bisa berjalan di server tanpa layar | [`services/convert.py`](backend/app/services/convert.py) |
| **Pillow** | Gambar ke PDF, hapus latar putih tanda tangan | Standar pengolahan gambar di Python | [`services/convert.py`](backend/app/services/convert.py), [`services/edit.py`](backend/app/services/edit.py) |
| **asyncio Semaphore + subprocess** | Menjalankan LibreOffice, OCR, dan Ghostscript dengan aman | Membatasi proses berat yang berjalan bersamaan dan memberi timeout, supaya server 512 MB tidak kehabisan memori | [`utils/runner.py`](backend/app/utils/runner.py) |
| **SSO UI (CAS 2.0) + JWT** | Login dengan akun UI | Civitas UI tidak perlu membuat akun baru, dan password tidak pernah melewati server kami | [`services/sso.py`](backend/app/services/sso.py), [`utils/auth.py`](backend/app/utils/auth.py) |
| **Docker** | Paket backend beserta semua program pendukung | LibreOffice, Tesseract, dan Ghostscript ikut terpasang, jadi berjalan sama di laptop maupun server | [`Dockerfile`](backend/Dockerfile) |
| **pytest + GitHub Actions + Ruff** | Tes otomatis dan pengecekan gaya kode di setiap push | Kesalahan ketahuan sebelum di-deploy | [`tests/`](backend/tests), [`workflows/`](.github/workflows) |
| **Next.js 15 + TypeScript + Tailwind CSS 4** | Website | Halaman alat dibuat statis sehingga cepat dibuka, dan tipe data mencegah salah kirim ke API | [`frontend/src/`](frontend/src) |
| **pdf.js + JSZip** | Preview langsung dan preview hasil di browser | Preview digambar di perangkat pengguna, jadi tidak menambah beban server | [`LivePreview.tsx`](frontend/src/components/tool/LivePreview.tsx), [`ResultPreview.tsx`](frontend/src/components/tool/ResultPreview.tsx) |

Penjelasan konsep yang lebih panjang ada di [`backend/docs/KONSEP.md`](backend/docs/KONSEP.md).

## 🏗️ Arsitektur

```mermaid
flowchart LR
    U["👤 Pengguna<br/>browser atau HP"] -->|buka website| FE["Frontend<br/>Next.js · Vercel"]
    FE -->|"upload file + opsi (REST)"| R
    FE -.->|login| SSO["SSO UI<br/>sso.ui.ac.id"]
    SSO -.->|tiket CAS| R

    subgraph API["Backend · FastAPI · Docker · Render"]
        R["routers/<br/>cek login, validasi input"] --> S["services/<br/>logika PDF"]
        S --> LIB["PyMuPDF · pikepdf · Pillow"]
        S --> EXT["LibreOffice · OCRmyPDF<br/>Tesseract · Ghostscript"]
        S --> TMP[("Folder sementara<br/>dihapus otomatis")]
    end
```

Alur satu proses, misalnya Tanda Tangan:

1. Pengguna memilih PDF dan gambar tanda tangan, lalu mengatur posisinya di **preview langsung**. Bagian ini dihitung di browser.
2. Frontend mengirim file dan posisi (pecahan 0 sampai 1 dari kiri atas halaman) ke `POST /api/sign`, sambil menampilkan progress upload.
3. Router memeriksa login atau batas tamu, jenis file, ukuran, dan nilai opsi, lalu menyimpan file ke folder sementara ber-UUID.
4. Service menempelkan tanda tangan dengan PyMuPDF. Proses berat berjalan di thread terpisah supaya server tetap bisa melayani pengguna lain.
5. Hasil dikirim balik, frontend menampilkan **preview hasil**, lalu folder sementara langsung dihapus.

## 📁 Struktur folder

```
ui-pdf-hub/
├── backend/                  # API Python
│   ├── app/
│   │   ├── main.py           # entry point: CORS, error handler, router, pembersih file
│   │   ├── config.py         # pengaturan dari environment variable
│   │   ├── routers/          # endpoint HTTP: validasi input dan respons
│   │   ├── services/         # logika PDF, konversi, OCR, SSO
│   │   └── utils/            # file sementara, parser halaman, subprocess, auth, rate limit
│   ├── tests/                # 56 tes pytest
│   ├── docs/                 # API, arsitektur, deploy, SSO, panduan git
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                 # Website Next.js
│   ├── src/app/              # halaman: beranda, /alat/[id], callback login
│   ├── src/components/       # komponen UI dan komponen alat (preview, dropzone, form)
│   ├── src/lib/              # konfigurasi alat, pemanggil API, auth, deteksi perangkat
│   └── package.json
├── docs/assets/              # gambar untuk README
├── .github/workflows/        # CI: tes dan build Docker
└── render.yaml               # konfigurasi deploy backend ke Render
```

## 🚀 Cara menjalankan

**Prasyarat:** Python 3.12, Node.js 20 atau lebih baru, dan Git. Docker Desktop opsional tetapi disarankan.

```bash
git clone https://github.com/AARQAM/ui-pdf-hub.git
cd ui-pdf-hub
```

### 1. Backend

**Pilihan A, dengan Docker (semua 19 alat aktif):**

```bash
cd backend
docker compose up --build
```

**Pilihan B, tanpa Docker:**

```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1        # Windows PowerShell
# source .venv/bin/activate       # macOS atau Linux
pip install -r requirements.txt
uvicorn app.main:app --reload
```

> [!TIP]
> Tanpa Docker, alat Kompres, OCR, PDF/A, dan Office ke PDF membutuhkan Ghostscript, Tesseract, OCRmyPDF, dan LibreOffice terpasang di laptop. Kalau belum ada, alat lain tetap berjalan normal, dan `GET /api/health` menunjukkan program mana yang belum tersedia.

Backend berjalan di http://localhost:8000. Buka http://localhost:8000/docs untuk mencoba setiap endpoint langsung dari browser.

### 2. Frontend

Buka terminal baru:

```bash
cd frontend
npm install
copy .env.example .env.local      # Windows (macOS atau Linux: cp)
npm run dev
```

Buka http://localhost:3000.

### Environment variable penting

Semuanya opsional untuk menjalankan di laptop. Daftar lengkap ada di [`backend/.env.example`](backend/.env.example) dan [`frontend/.env.example`](frontend/.env.example).

| Variabel | Default | Fungsi |
|---|---|---|
| `AUTH_REQUIRED` | `false` | `true` berarti semua alat wajib login SSO UI |
| `GUEST_RATE_LIMIT` | `30` | Batas proses per jam untuk tamu, per IP |
| `MAX_UPLOAD_MB` / `MAX_FILES` | `25` / `20` | Batas ukuran file dan jumlah file per proses |
| `JWT_SECRET` | acak | Wajib diisi di server agar login tetap berlaku setelah restart |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Alamat backend yang dipanggil frontend |

Panduan deploy ke Render dan Vercel ada di [`backend/docs/DEPLOY.md`](backend/docs/DEPLOY.md).

## 🧪 Pengujian

```bash
cd backend
pip install -r requirements-dev.txt
pytest -v        # 56 tes
ruff check .     # cek gaya kode
```

Tes mencakup ke-19 endpoint alat, parser rentang halaman, login SSO dengan respons CAS tiruan, batas tamu, dan pesan error. Tes yang membutuhkan LibreOffice, Tesseract, atau Ghostscript otomatis dilewati jika programnya tidak ada di laptop. Di GitHub Actions, tes dijalankan setiap kali ada push.

## 🛡️ Validasi input dan penanganan error

- **Jenis dan ukuran file** diperiksa sebelum diproses. Batasnya 25 MB per file dan 20 file per proses.
- **Opsi** seperti rentang halaman (`1-3,5`), posisi, sudut, dan warna divalidasi, dengan pesan error berbahasa Indonesia yang menjelaskan cara memperbaikinya.
- **PDF berpassword** atau rusak dikenali dan diberi pesan yang jelas, bukan error 500.
- **Proses berat** dibatasi jumlahnya dan diberi timeout, supaya satu file besar tidak membuat server macet.
- **Batas tamu** mengembalikan status 429 beserta perkiraan waktu tunggu.
- Semua error melewati satu penangan terpusat, sehingga frontend selalu menerima format yang sama: `{"detail": "pesan"}`.

## 🔐 Pengelolaan data dan privasi

File pengguna **sengaja tidak disimpan**, karena dokumen mahasiswa sering berisi data pribadi. Data yang dikelola aplikasi:

| Data | Disimpan di | Umur |
|---|---|---|
| File yang diunggah dan hasilnya | Folder sementara ber-UUID di server | Dihapus setelah hasil terkirim. Sisa yang tertinggal lebih dari 30 menit dibersihkan otomatis setiap 5 menit |
| Token login (JWT) | `localStorage` di browser pengguna | 12 jam |
| Hitungan proses tamu per IP | Memori server | Jendela 1 jam |
| Daftar kode fakultas UI | [`org_codes.json`](backend/app/data/org_codes.json) | Tetap, dipakai untuk menampilkan fakultas pengguna setelah login |

Tidak ada database, sehingga tidak ada file maupun dokumen pengguna yang tersimpan permanen.

## 👥 Tim

| Nama | NPM | Program Studi | Peran |
|---|---|---|---|
| **Andi Arqam Mujahid** | 2606748055 | Sistem Informasi | Backend Python dan FastAPI, Docker, SSO UI, deployment |
| **Vincenzo Leon Simatupang** | 2606806194 | Ilmu Komputer | Frontend Next.js, desain UI/UX |

Fakultas Ilmu Komputer, Universitas Indonesia.

## 📚 Dokumentasi lanjutan

| Dokumen | Isi |
|---|---|
| [`backend/docs/API.md`](backend/docs/API.md) | Kontrak setiap endpoint: field, tipe, dan contoh |
| [`backend/docs/KONSEP.md`](backend/docs/KONSEP.md) | Penjelasan arsitektur dan konsep teknis |
| [`backend/docs/SSO.md`](backend/docs/SSO.md) | Cara kerja login SSO UI |
| [`backend/docs/DEPLOY.md`](backend/docs/DEPLOY.md) | Deploy ke Render dan Vercel |
| [`backend/README.md`](backend/README.md) | Detail backend |
| [`frontend/README.md`](frontend/README.md) | Detail frontend |

## 🙏 Atribusi

- Ide dan alur penggunaan UI PDF Hub terinspirasi dari [iLovePDF](https://www.ilovepdf.com/) dan [PDF IPB](https://pdf.ipb.ac.id/), yang menjadi referensi kami dalam merancang daftar alat dan pengalaman pengguna. UI PDF Hub tidak memakai kode, logo, atau aset dari kedua situs tersebut.
- Daftar kode fakultas UI diambil dari [ristekoss/SSO](https://github.com/ristekoss/SSO) (lisensi MIT).
- PDF diolah dengan [PyMuPDF](https://github.com/pymupdf/PyMuPDF), [pikepdf](https://github.com/pikepdf/pikepdf), [OCRmyPDF](https://github.com/ocrmypdf/OCRmyPDF), dan [pdf.js](https://github.com/mozilla/pdf.js).

<div align="center"><sub>Dibuat oleh mahasiswa Fasilkom UI ☕</sub></div>
