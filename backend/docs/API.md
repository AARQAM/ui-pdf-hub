# Kontrak API UI PDF Hub (untuk tim frontend)

Base URL:
- Lokal: `http://localhost:8000`
- Produksi: `https://<nama-service>.onrender.com` (simpan di env frontend, misalnya `NEXT_PUBLIC_API_URL` atau `VITE_API_URL`)

Dokumentasi interaktif (bisa dicoba langsung dari browser): `GET /docs`

## Aturan umum

| Hal | Aturan |
|---|---|
| Format request | Semua endpoint pemrosesan memakai `POST` dengan `multipart/form-data` (pakai `FormData` di JavaScript) |
| Respons sukses | File biner (`application/pdf`, `application/zip`, atau `image/jpeg`), kecuali `/api/info`, `/api/compare`, `/api/health`, `/api/features` yang mengembalikan JSON |
| Nama file hasil | Ada di header `Content-Disposition` (sudah di-expose lewat CORS) |
| Respons error | JSON `{"detail": "pesan dalam Bahasa Indonesia"}`. Pesan ini aman langsung ditampilkan ke user |
| Batas ukuran | Default 25 MB per file dan 20 file per request (lihat `GET /api/features`) |
| Nomor halaman | Mulai dari 1. Format rentang: `1-3,5,8-` (`8-` = halaman 8 sampai akhir). Kosong = semua halaman |
| Koordinat | Pecahan 0 sampai 1 dari kiri-atas halaman. `x=0.5` = tengah lebar halaman. Jadi frontend tidak perlu tahu ukuran halaman dalam point |

Kode status error:

| Kode | Arti |
|---|---|
| 400 | Input salah (file bukan PDF, halaman di luar batas, PDF terkunci, dll) |
| 401 | Password salah (`/api/unlock`) |
| 413 | File terlalu besar |
| 422 | Isian form tidak valid, atau file tidak bisa diproses (misalnya kata sensor tidak ditemukan) |
| 503 | Program pendukung (LibreOffice/OCR/Ghostscript) tidak terpasang di server |
| 504 | Proses terlalu lama (timeout) |

## Contoh pemanggilan dari frontend (JavaScript)

```js
const API = import.meta.env.VITE_API_URL; // atau process.env.NEXT_PUBLIC_API_URL

export async function callTool(endpoint, fields) {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) value.forEach((v) => form.append(key, v)); // banyak file
    else form.append(key, value);
  }

  const res = await fetch(`${API}${endpoint}`, { method: "POST", body: form });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Terjadi kesalahan." }));
    throw new Error(err.detail);
  }

  const type = res.headers.get("content-type") || "";
  if (type.includes("application/json")) return res.json();

  // Ambil nama file dari header Content-Disposition
  const disposition = res.headers.get("content-disposition") || "";
  const match = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
  const filename = match ? decodeURIComponent(match[1]) : "hasil";
  const blob = await res.blob();
  return { blob, filename, headers: res.headers };
}

// Memicu download di browser
export function downloadBlob({ blob, filename }) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

// Contoh: gabung PDF
// const result = await callTool("/api/merge", { files: [file1, file2] });
// downloadBlob(result);
```

Catatan: jangan set header `Content-Type` secara manual saat mengirim `FormData`. Browser akan mengisinya sendiri beserta `boundary`.

Untuk progress bar upload, `fetch` belum mendukung progress upload. Pakai `XMLHttpRequest` atau `axios` dengan `onUploadProgress` kalau ingin progress bar.

---

## Endpoint pendukung (JSON)

### `GET /api/health`
Cek server hidup. Panggil saat halaman pertama kali dibuka untuk "membangunkan" server gratis yang sedang tidur.
```json
{"status": "ok", "version": "1.0.0",
 "tools": {"libreoffice": true, "ocrmypdf": true, "tesseract": true, "ghostscript": true, "qpdf": true}}
```

### `GET /api/features`
Daftar fitur untuk membuat grid kartu tool di homepage.
```json
{"max_upload_mb": 25, "max_files": 20,
 "features": [{"id": "merge", "name": "Gabung PDF", "endpoint": "/api/merge", "accept": ".pdf", "multiple": true}, "..."]}
```

### `POST /api/info`
| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `file` | file PDF | ya | |

Respons: `{"filename", "size", "encrypted", "pages", "has_text", "first_page_size_pt", "metadata"}`.
Berguna untuk menampilkan jumlah halaman, atau menyarankan OCR kalau `has_text` = false. Kalau PDF terkunci: `{"encrypted": true, "pages": null, "message": "..."}`.

---

## Atur PDF

### `POST /api/merge` — Gabung PDF
| Field | Tipe | Wajib | Default | Keterangan |
|---|---|---|---|---|
| `files` | file PDF (banyak) | ya | | Minimal 2. Append `files` berulang kali. Urutan = urutan append |

Respons: `application/pdf` (`<nama>_gabung.pdf`)

### `POST /api/split` — Pisah PDF
| Field | Tipe | Wajib | Default | Keterangan |
|---|---|---|---|---|
| `file` | PDF | ya | | |
| `mode` | `every` \| `ranges` \| `extract` | tidak | `every` | `every`: pecah tiap N halaman. `ranges`: tiap rentang jadi 1 file. `extract`: halaman terpilih jadi 1 file |
| `every` | int | tidak | `1` | Untuk mode `every` |
| `ranges` | string | untuk `ranges`/`extract` | | Contoh `1-3,4-6` |

Respons: `application/zip` berisi `<nama>_hal_1-3.pdf`, dst. Kalau hasilnya cuma 1 file, langsung `application/pdf`.

### `POST /api/organize` — Atur halaman (urutkan, hapus, gandakan)
| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `file` | PDF | ya | |
| `order` | string | ya | Urutan baru, contoh `3,1,2,5-7`. Halaman yang tidak disebut DIHAPUS. Boleh duplikat. `5-3` berarti 5,4,3 |

Tips UI: tampilkan thumbnail (pakai pdf.js atau `/api/pdf-to-jpg` dengan DPI rendah), user drag-and-drop, lalu kirim urutannya sebagai string.

### `POST /api/rotate` — Putar
| Field | Tipe | Wajib | Default | Keterangan |
|---|---|---|---|---|
| `file` | PDF | ya | | |
| `angle` | `90` \| `180` \| `270` | tidak | `90` | Searah jarum jam, ditambahkan ke rotasi yang sudah ada |
| `pages` | string | tidak | semua | |

### `POST /api/crop` — Crop
| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `file` | PDF | ya | |
| `x`, `y` | float 0..1 | ya | Pojok kiri-atas area yang DISIMPAN |
| `width`, `height` | float 0..1 | ya | Ukuran area |
| `pages` | string | tidak | Default semua halaman |

---

## Optimasi

### `POST /api/compress` — Kompres
| Field | Tipe | Default | Keterangan |
|---|---|---|---|
| `file` | PDF | | |
| `level` | `low` \| `recommended` \| `extreme` | `recommended` | `extreme` = paling kecil, gambar agak buram |

Header respons tambahan: `X-Original-Size`, `X-Compressed-Size` (byte), `X-Saved-Percent`. Tampilkan misalnya "Hemat 62%". Kalau PDF sudah optimal, file asli dikembalikan dengan `X-Saved-Percent: 0.0`.

### `POST /api/ocr` — OCR (OCRmyPDF + Tesseract)
| Field | Tipe | Default | Keterangan |
|---|---|---|---|
| `file` | PDF | | Hasil scan |
| `language` | string | `ind+eng` | Kode bahasa Tesseract. Yang terpasang: `ind`, `eng` |
| `force` | bool | `false` | OCR ulang walau sudah ada teks |
| `deskew` | bool | `false` | Luruskan halaman miring |

Bisa memakan waktu 5 sampai 60 detik per beberapa halaman. Tampilkan loading. Error 422 dengan pesan "sudah memiliki teks" berarti PDF tidak perlu OCR.

### `POST /api/pdfa` — PDF ke PDF/A
| Field | Tipe | Default |
|---|---|---|
| `file` | PDF | |
| `part` | `1` \| `2` \| `3` | `2` |

### `POST /api/repair` — Perbaiki PDF
| Field | Tipe |
|---|---|
| `file` | PDF (boleh rusak) |

---

## Konversi

### `POST /api/image-to-pdf` — Gambar ke PDF
| Field | Tipe | Default | Keterangan |
|---|---|---|---|
| `files` | gambar (banyak) | | jpg, jpeg, png, bmp, gif, tif, tiff, webp. 1 gambar = 1 halaman |
| `page_size` | `A4` \| `LETTER` \| `LEGAL` \| `FIT` | `A4` | `FIT` = ukuran halaman mengikuti gambar |
| `orientation` | `auto` \| `portrait` \| `landscape` | `auto` | |
| `margin` | float (point) | `20` | 0 sampai 100 |

### `POST /api/pdf-to-jpg` — PDF ke JPG
| Field | Tipe | Default | Keterangan |
|---|---|---|---|
| `file` | PDF | | |
| `dpi` | int 50..300 | `150` | |
| `pages` | string | semua | |

Respons: `application/zip` berisi `<nama>_hal_1.jpg`, dst. Kalau hanya 1 halaman: langsung `image/jpeg`.

### `POST /api/office-to-pdf` — Word/Excel/PowerPoint ke PDF
| Field | Tipe | Keterangan |
|---|---|---|
| `file` | dokumen | .doc .docx .odt .rtf .txt .xls .xlsx .ods .csv .ppt .pptx .odp |

Konversi pertama setelah server bangun bisa 10 sampai 30 detik (LibreOffice sedang start).

---

## Edit

### `POST /api/page-numbers` — Nomor halaman
| Field | Tipe | Default | Keterangan |
|---|---|---|---|
| `file` | PDF | | |
| `position` | `bottom-center` \| `bottom-left` \| `bottom-right` \| `top-center` \| `top-left` \| `top-right` | `bottom-center` | |
| `format` | string | `{n}` | Pakai `{n}` dan `{total}`, contoh `Halaman {n} dari {total}` |
| `start` | int | `1` | Nomor awal |
| `font_size` | float 6..48 | `11` | |
| `margin` | float 0..144 | `28` | Jarak dari tepi, dalam point |
| `color` | hex | `#000000` | |
| `pages` | string | semua | Halaman yang diberi nomor (misalnya lewati cover: `2-`) |

### `POST /api/watermark` — Watermark teks atau gambar
| Field | Tipe | Default | Keterangan |
|---|---|---|---|
| `file` | PDF | | |
| `text` | string | | Isi `text` ATAU `image` |
| `image` | gambar | | Logo. Kalau dikirim, `text` diabaikan |
| `font_size` | float | `48` | Untuk teks |
| `opacity` | float 0..1 | `0.25` | |
| `angle` | float | `45` | Kemiringan teks (derajat) |
| `color` | hex | `#808080` | Untuk teks |
| `scale` | float 0..1 | `0.5` | Ukuran gambar relatif halaman |
| `pages` | string | semua | |

### `POST /api/redact` — Sensor permanen
| Field | Tipe | Keterangan |
|---|---|---|
| `file` | PDF | |
| `terms` | string | Kata/kalimat yang disensor, SATU PER BARIS (`\n`). Contoh: `2306123456\n08123456789` |
| `areas` | string JSON | Kotak manual: `[{"page":1,"x":0.1,"y":0.2,"width":0.3,"height":0.05}]` |
| `fill_color` | hex | Default `#000000` |

Minimal isi `terms` atau `areas`. Teks di bawah kotak benar-benar dihapus dari file (tidak bisa di-copy lagi). Error 422 kalau kata tidak ditemukan.

### `POST /api/sign` — Tempel tanda tangan (gambar)
| Field | Tipe | Default | Keterangan |
|---|---|---|---|
| `file` | PDF | | |
| `signature` | gambar | | PNG transparan paling bagus. Foto di kertas putih juga bisa |
| `page` | int | `1` | |
| `x`, `y` | float 0..1 | `0.6`, `0.8` | Pojok kiri-atas tanda tangan |
| `width` | float 0..1 | `0.25` | Lebar relatif halaman, tinggi otomatis |
| `remove_background` | bool | `true` | Hapus latar putih |

Tips UI: tampilkan halaman sebagai gambar, user drag kotak tanda tangan, lalu hitung `x = left / lebarGambar`, `y = top / tinggiGambar`, `width = lebarKotak / lebarGambar`. Tanda tangan ini hanya gambar, BUKAN tanda tangan digital bersertifikat.

---

## Keamanan

### `POST /api/protect` — Kunci PDF
| Field | Tipe | Default | Keterangan |
|---|---|---|---|
| `file` | PDF | | |
| `password` | string (min 4) | | Password untuk membuka |
| `owner_password` | string | sama dengan `password` | Untuk mengubah izin |
| `allow_print` | bool | `true` | |
| `allow_copy` | bool | `false` | |

Enkripsi AES-256.

### `POST /api/unlock` — Buka kunci
| Field | Tipe |
|---|---|
| `file` | PDF |
| `password` | string |

401 kalau password salah. Fitur ini butuh password yang benar, bukan alat pembobol.

---

## Bandingkan

### `POST /api/compare` — Bandingkan teks dua PDF (JSON)
| Field | Tipe | Keterangan |
|---|---|---|
| `file_a` | PDF | Versi lama |
| `file_b` | PDF | Versi baru |

Respons:
```json
{
  "file_a": "v1.pdf", "file_b": "v2.pdf",
  "similarity": 87.5,
  "identical": false,
  "lines_a": 120, "lines_b": 123,
  "stats": {"added": 3, "removed": 1, "changed": 2},
  "changes": [
    {"type": "changed", "old_start": 4, "new_start": 4,
     "old_lines": ["Bab 1 Pendahuluan"], "new_lines": ["Bab 1 Latar Belakang"]},
    {"type": "added", "old_start": 10, "new_start": 10, "old_lines": [], "new_lines": ["Baris baru"]}
  ]
}
```
Tampilkan `removed`/`old_lines` dengan latar merah dan `added`/`new_lines` dengan latar hijau. PDF hasil scan tidak punya teks, jadi OCR dulu.