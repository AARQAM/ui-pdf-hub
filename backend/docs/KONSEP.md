# Arsitektur & Konsep Backend UI PDF Hub

Dokumen ini untuk dipahami semua anggota dan dipakai sebagai bahan bagian "Arsitektur" di video demo.

## 1. Gambaran arsitektur

```mermaid
flowchart LR
    U[Browser mahasiswa] -->|HTML/JS| V[Frontend di Vercel]
    U -->|POST multipart/form-data| API

    subgraph Render [Container Docker di Render]
        API[FastAPI + Uvicorn] --> R[Routers<br/>validasi input]
        R --> S[Services<br/>logika PDF]
        S --> L1[pikepdf / qpdf<br/>gabung, pisah, kunci, perbaiki]
        S --> L2[PyMuPDF<br/>watermark, nomor, sensor, JPG]
        S -->|subprocess| P1[LibreOffice headless<br/>Office ke PDF]
        S -->|subprocess| P2[OCRmyPDF + Tesseract<br/>OCR, PDF/A]
        S -->|subprocess| P3[Ghostscript<br/>kompres]
        S --> T[(Folder sementara<br/>/tmp/uipdfhub)]
    end

    GH[GitHub] -->|push| CI[GitHub Actions<br/>lint + test + build]
    GH -->|auto deploy| Render
    GH -->|auto deploy| V
```

Lapisan kode (setiap lapisan punya satu tanggung jawab):

| Lapisan | Folder | Tugas |
|---|---|---|
| Entry point | `app/main.py` | Membuat aplikasi, CORS, error handler, mendaftarkan router, janitor |
| Konfigurasi | `app/config.py` | Membaca environment variable |
| Routers | `app/routers/` | Menerima HTTP request, validasi form, memanggil service, mengirim file |
| Services | `app/services/` | Logika PDF murni (tidak tahu soal HTTP) |
| Utils | `app/utils/` | File sementara, parser halaman, menjalankan program eksternal, error |

Kenapa dipisah router dan service? Service bisa dites dan dipakai ulang tanpa HTTP, dan router tetap pendek. Ini pola *separation of concerns*.

## 2. Alur satu request (contoh: Kompres PDF)

1. Frontend mengirim `POST /api/compress` berisi file dan `level=recommended`.
2. FastAPI memvalidasi `level` (harus salah satu dari 3 nilai) otomatis dari type hint `Literal[...]`.
3. Router membuat `Workspace` (folder sementara unik, nama acak UUID).
4. `save_upload` menyimpan file per potongan 1 MB sambil menghitung ukuran. Lebih dari batas: ditolak 413. Bukan PDF: ditolak 400.
5. Service menjalankan Ghostscript lewat `subprocess` di thread terpisah, dengan antrean semaphore dan timeout.
6. Hasil dikirim sebagai `FileResponse` dengan header `X-Saved-Percent`.
7. Setelah file selesai terkirim, `BackgroundTask` menghapus folder sementara.

## 3. Konsep di luar materi kelas (untuk dijelaskan di video)

### a. REST API dan FastAPI
Backend tidak membuat tampilan; ia menyediakan *endpoint* HTTP yang dipanggil frontend. FastAPI memakai *type hints* Python untuk validasi input dan otomatis membuat dokumentasi interaktif di `/docs` (OpenAPI/Swagger).

```python
async def rotate(file: UploadFile, angle: int = Form(90), pages: str | None = Form(None)):
```
FastAPI tahu `file` adalah upload, `angle` harus angka, dan `pages` boleh kosong.

### b. Asynchronous programming (`async`/`await`)
Server melayani banyak user sekaligus. Saat menunggu upload dari jaringan (`await upload.read()`), event loop bisa melayani request lain, bukan diam menunggu.

Masalahnya: pekerjaan berat seperti mengolah PDF itu *blocking* (CPU sibuk). Kalau dijalankan langsung di event loop, server macet untuk semua orang. Solusinya `run_in_threadpool`:
```python
out = await run_in_threadpool(organize.merge_pdfs, inputs, ws.file("merged.pdf"))
```
Pekerjaan dipindah ke thread lain, event loop tetap bebas. Analogi: kasir (event loop) tidak ikut memasak, ia menyerahkan pesanan ke dapur (thread pool) lalu melayani pembeli berikutnya.

### c. Subprocess: memanggil program lain dari Python
LibreOffice, OCRmyPDF, dan Ghostscript bukan library Python, melainkan program terpisah. Python menjalankannya seperti kita mengetik perintah di terminal:
```python
subprocess.run(["gs", "-sDEVICE=pdfwrite", f"-sOutputFile={out}", str(input_path)], timeout=180)
```
Tiga hal penting:
- **Argumen berupa list, bukan string.** Nama file dari user tidak pernah ditafsirkan shell, sehingga mencegah *command injection* (misalnya file bernama `a.pdf; rm -rf /`).
- **Timeout.** File aneh tidak bisa membuat server macet selamanya.
- **Exit code.** `0` artinya sukses. OCRmyPDF punya kode khusus, misalnya `6` = PDF sudah punya teks, `8` = PDF terkunci. Kode ini diterjemahkan jadi pesan bahasa Indonesia.

### d. Concurrency control dengan Semaphore
Server gratis hanya punya RAM 512 MB. LibreOffice saja bisa memakai 200 MB lebih. Kalau 3 user konversi bersamaan, server bisa kehabisan memori dan mati. `asyncio.Semaphore(1)` membuat proses berat antre satu per satu:
```python
async with heavy_semaphore:
    return await run_in_threadpool(_run_sync, args, timeout)
```
Analogi: satu ruang ganti dengan satu kunci. Yang lain menunggu di luar, bukan berdesakan.

### e. Penanganan file dan pembersihan file sementara
- Setiap request punya folder sendiri (`/tmp/uipdfhub/<uuid>/`), jadi file user A tidak tercampur dengan user B.
- Nama file di disk dibuat server (`input_000.pdf`), bukan dari user, untuk mencegah *path traversal* (`../../etc/passwd`).
- Upload dibaca per potongan (*streaming*), sehingga file 25 MB tidak dimuat utuh ke RAM.
- Tiga lapis pembersihan:
  1. Error: `with Workspace()` langsung menghapus folder (context manager `__exit__`).
  2. Sukses: `BackgroundTask` menghapus folder SETELAH file terkirim.
  3. Jaring pengaman: tugas `janitor` di `lifespan` menghapus folder berumur lebih dari 30 menit, tiap 5 menit.
- Privasi: file user tidak disimpan permanen. Ini poin bagus untuk disebut di video.

### f. Docker dan containerization
Masalah klasik: "di laptopku jalan, di server tidak". Docker membungkus aplikasi BESERTA sistem operasinya (Debian), program (LibreOffice, Tesseract + bahasa Indonesia, Ghostscript, qpdf), dan library Python menjadi satu *image*. Image yang sama jalan di laptop, di GitHub Actions, dan di Render.

Hal yang ditunjukkan di `Dockerfile`:
- `FROM python:3.12-slim`: mulai dari image Python yang kecil.
- `apt-get install ... && rm -rf /var/lib/apt/lists/*`: pasang program lalu hapus cache agar image kecil.
- `COPY requirements.txt` sebelum `COPY app`: *layer caching*, sehingga build ulang cepat kalau cuma kode yang berubah.
- `USER app`: container tidak berjalan sebagai root (keamanan).
- `${PORT}`: port diisi oleh hosting.

### g. CORS (Cross-Origin Resource Sharing)
Frontend (`vercel.app`) dan backend (`onrender.com`) beda domain. Browser memblokir request lintas domain kecuali backend mengizinkan. `CORSMiddleware` mengizinkan hanya domain di `CORS_ORIGINS`, dan meng-*expose* header `Content-Disposition` agar frontend bisa membaca nama file hasil.

### h. Konfigurasi lewat environment variable (12-Factor App)
Nilai yang berbeda antara laptop dan server (domain CORS, batas upload) tidak ditulis di kode, tetapi dibaca dari environment. Kode yang sama bisa jalan di mana saja tanpa diubah.

### i. Automated testing dan CI/CD
- `pytest` + `TestClient` menguji 44 skenario: dari gabung PDF sampai memastikan teks yang disensor benar-benar hilang.
- File contoh dibuat oleh kode saat test (tidak perlu menyimpan PDF di repo).
- GitHub Actions menjalankan lint dan test di setiap push (CI), lalu Render otomatis deploy versi baru (CD).

### j. Keamanan PDF
- **Kunci**: enkripsi AES-256 (revisi 6 spesifikasi PDF).
- **Sensor**: memakai *redaction* sungguhan. Teks di bawah kotak hitam dihapus dari isi file, bukan sekadar ditutupi. Bedanya bisa didemokan: coba copy teks di area yang disensor, hasilnya kosong. Metadata juga dibersihkan.
- **Buka kunci** butuh password yang benar, jadi bukan alat pembobol.

### k. Sistem koordinat relatif
PDF mengukur posisi dalam *point* (1/72 inci) dan halaman bisa diputar. Supaya frontend tidak pusing, API memakai pecahan 0..1 dari pojok kiri-atas halaman yang terlihat. Backend mengubahnya ke koordinat PDF, dan halaman yang diputar dinormalkan dulu dengan `remove_rotation()`.

## 4. Library dan program yang dipakai

| Nama | Jenis | Dipakai untuk |
|---|---|---|
| FastAPI, Uvicorn | Library Python | Web framework dan server ASGI |
| pikepdf (memakai qpdf) | Library Python | Gabung, pisah, putar, atur, kunci, buka kunci, perbaiki |
| PyMuPDF | Library Python | Crop, nomor halaman, watermark, sensor, tanda tangan, PDF ke JPG, ekstraksi teks |
| Pillow | Library Python | Membaca gambar, orientasi EXIF, hapus latar putih tanda tangan |
| OCRmyPDF + Tesseract | Program | OCR (bahasa Indonesia & Inggris) dan PDF/A |
| LibreOffice headless | Program | Word/Excel/PowerPoint ke PDF |
| Ghostscript | Program | Kompres PDF, rencana B perbaikan PDF |
| difflib | Bawaan Python | Bandingkan teks dua PDF |

Lisensi: PyMuPDF memakai AGPL. Aman untuk proyek kuliah yang repo-nya publik/open source.