// Konfigurasi setiap alat: endpoint backend, jenis file, dan opsi form.
// Nama field (name) HARUS sama dengan nama field di backend (lihat backend/docs/API.md).

type Base = {
  name: string;
  label: string;
  help?: string;
  /** Tampilkan field hanya jika field lain bernilai tertentu */
  showIf?: { field: string; equals: string[] };
};

export type Field =
  | (Base & { type: "select"; options: { value: string; label: string }[]; default: string })
  | (Base & { type: "text"; placeholder?: string; default?: string; required?: boolean })
  | (Base & { type: "textarea"; placeholder?: string; required?: boolean })
  | (Base & { type: "password"; required?: boolean; minLength?: number })
  | (Base & { type: "number"; min: number; max: number; step?: number; default: number })
  /** Slider 0..100% yang dikirim ke backend sebagai pecahan 0..1 */
  | (Base & { type: "percent"; default: number; min?: number; max?: number })
  | (Base & { type: "checkbox"; default: boolean })
  | (Base & { type: "color"; default: string })
  | (Base & { type: "file"; accept: string; required?: boolean });

/** Jenis preview langsung (lihat components/tool/LivePreview.tsx) */
export type LiveKind = "watermark" | "page-numbers" | "sign" | "crop";

export type FileSlot = { name: string; label: string };

export type Tool = {
  id: string;
  endpoint: string;
  /** Atribut accept untuk input file */
  accept: string;
  acceptLabel: string;
  /** Nama field file utama di backend: "file" (satu) atau "files" (banyak) */
  fileField?: "file" | "files";
  minFiles?: number;
  /** Untuk alat dengan dua input terpisah, misalnya Bandingkan */
  slots?: FileSlot[];
  fields: Field[];
  actionLabel: string;
  result: "file" | "compare";
  /** Proses berat yang bisa lama (OCR, Office) */
  slow?: boolean;
  /** Tampilkan preview langsung halaman PDF sebelum diproses */
  livePreview?: LiveKind;
};

const PDF = { accept: ".pdf,application/pdf", acceptLabel: "PDF" };
const IMAGES = {
  accept: ".jpg,.jpeg,.png,.bmp,.gif,.tif,.tiff,.webp",
  acceptLabel: "JPG, PNG, WEBP, BMP, GIF, TIFF",
};

const pagesField: Field = {
  type: "text",
  name: "pages",
  label: "Halaman",
  placeholder: "Kosongkan untuk semua, contoh: 1-3,5",
};

export const tools: Record<string, Tool> = {
  merge: {
    id: "merge", endpoint: "/api/merge", ...PDF, fileField: "files", minFiles: 2,
    fields: [], actionLabel: "Gabung PDF", result: "file",
  },
  split: {
    id: "split", endpoint: "/api/split", ...PDF, fileField: "file",
    fields: [
      {
        type: "select", name: "mode", label: "Cara memisah", default: "every",
        options: [
          { value: "every", label: "Setiap N halaman" },
          { value: "ranges", label: "Per rentang (tiap rentang jadi 1 file)" },
          { value: "extract", label: "Ambil halaman tertentu (jadi 1 file)" },
        ],
      },
      { type: "number", name: "every", label: "Pisah setiap berapa halaman", min: 1, max: 500, default: 1, showIf: { field: "mode", equals: ["every"] } },
      { type: "text", name: "ranges", label: "Rentang halaman", placeholder: "contoh: 1-3,4-6,7", required: true, showIf: { field: "mode", equals: ["ranges", "extract"] } },
    ],
    actionLabel: "Pisah PDF", result: "file",
  },
  organize: {
    id: "organize", endpoint: "/api/organize", ...PDF, fileField: "file",
    fields: [
      {
        type: "text", name: "order", label: "Urutan halaman baru", required: true,
        placeholder: "contoh: 3,1,2,5-7",
        help: "Halaman yang tidak ditulis akan dihapus. Boleh diulang untuk menggandakan. 5-3 berarti 5,4,3.",
      },
    ],
    actionLabel: "Atur Halaman", result: "file",
  },
  rotate: {
    id: "rotate", endpoint: "/api/rotate", ...PDF, fileField: "file",
    fields: [
      {
        type: "select", name: "angle", label: "Putar", default: "90",
        options: [
          { value: "90", label: "90° searah jarum jam" },
          { value: "180", label: "180°" },
          { value: "270", label: "90° berlawanan jarum jam" },
        ],
      },
      pagesField,
    ],
    actionLabel: "Putar PDF", result: "file",
  },
  crop: {
    id: "crop", endpoint: "/api/crop", ...PDF, fileField: "file", livePreview: "crop",
    fields: [
      { type: "percent", name: "x", label: "Mulai dari kiri", default: 5, max: 99 },
      { type: "percent", name: "y", label: "Mulai dari atas", default: 5, max: 99 },
      { type: "percent", name: "width", label: "Lebar area", default: 90, min: 1 },
      { type: "percent", name: "height", label: "Tinggi area", default: 90, min: 1 },
      pagesField,
    ],
    actionLabel: "Crop PDF", result: "file",
  },
  compress: {
    id: "compress", endpoint: "/api/compress", ...PDF, fileField: "file", slow: true,
    fields: [
      {
        type: "select", name: "level", label: "Tingkat kompresi", default: "recommended",
        options: [
          { value: "low", label: "Rendah (kualitas tinggi)" },
          { value: "recommended", label: "Disarankan (seimbang)" },
          { value: "extreme", label: "Ekstrem (ukuran paling kecil)" },
        ],
      },
    ],
    actionLabel: "Kompres PDF", result: "file",
  },
  ocr: {
    id: "ocr", endpoint: "/api/ocr", ...PDF, fileField: "file", slow: true,
    fields: [
      {
        type: "select", name: "language", label: "Bahasa dokumen", default: "ind+eng",
        options: [
          { value: "ind+eng", label: "Indonesia + Inggris" },
          { value: "ind", label: "Indonesia" },
          { value: "eng", label: "Inggris" },
        ],
      },
      { type: "checkbox", name: "deskew", label: "Luruskan halaman yang miring", default: false },
      { type: "checkbox", name: "force", label: "OCR ulang walau PDF sudah punya teks", default: false },
    ],
    actionLabel: "Jalankan OCR", result: "file",
  },
  pdfa: {
    id: "pdfa", endpoint: "/api/pdfa", ...PDF, fileField: "file", slow: true,
    fields: [
      {
        type: "select", name: "part", label: "Versi PDF/A", default: "2",
        options: [
          { value: "1", label: "PDF/A-1" },
          { value: "2", label: "PDF/A-2 (disarankan)" },
          { value: "3", label: "PDF/A-3" },
        ],
      },
    ],
    actionLabel: "Konversi ke PDF/A", result: "file",
  },
  repair: {
    id: "repair", endpoint: "/api/repair", ...PDF, fileField: "file",
    fields: [], actionLabel: "Perbaiki PDF", result: "file",
  },
  "image-to-pdf": {
    id: "image-to-pdf", endpoint: "/api/image-to-pdf", ...IMAGES, fileField: "files", minFiles: 1,
    fields: [
      {
        type: "select", name: "page_size", label: "Ukuran kertas", default: "A4",
        options: [
          { value: "A4", label: "A4" },
          { value: "LETTER", label: "Letter" },
          { value: "LEGAL", label: "Legal" },
          { value: "FIT", label: "Sesuai ukuran gambar" },
        ],
      },
      {
        type: "select", name: "orientation", label: "Orientasi", default: "auto",
        options: [
          { value: "auto", label: "Otomatis" },
          { value: "portrait", label: "Potret" },
          { value: "landscape", label: "Lanskap" },
        ],
        showIf: { field: "page_size", equals: ["A4", "LETTER", "LEGAL"] },
      },
      { type: "number", name: "margin", label: "Margin (point)", min: 0, max: 100, default: 20, showIf: { field: "page_size", equals: ["A4", "LETTER", "LEGAL"] } },
    ],
    actionLabel: "Buat PDF", result: "file",
  },
  "pdf-to-jpg": {
    id: "pdf-to-jpg", endpoint: "/api/pdf-to-jpg", ...PDF, fileField: "file",
    fields: [
      {
        type: "select", name: "dpi", label: "Kualitas gambar", default: "150",
        options: [
          { value: "72", label: "Rendah (72 DPI)" },
          { value: "150", label: "Sedang (150 DPI)" },
          { value: "300", label: "Tinggi (300 DPI)" },
        ],
      },
      pagesField,
    ],
    actionLabel: "Ubah ke JPG", result: "file",
  },
  "office-to-pdf": {
    id: "office-to-pdf", endpoint: "/api/office-to-pdf", fileField: "file", slow: true,
    accept: ".doc,.docx,.odt,.rtf,.txt,.xls,.xlsx,.ods,.csv,.ppt,.pptx,.odp",
    acceptLabel: "Word, Excel, PowerPoint, ODT, RTF, TXT",
    fields: [], actionLabel: "Ubah ke PDF", result: "file",
  },
  "page-numbers": {
    id: "page-numbers", endpoint: "/api/page-numbers", ...PDF, fileField: "file", livePreview: "page-numbers",
    fields: [
      {
        type: "select", name: "position", label: "Posisi", default: "bottom-center",
        options: [
          { value: "bottom-center", label: "Bawah tengah" },
          { value: "bottom-right", label: "Bawah kanan" },
          { value: "bottom-left", label: "Bawah kiri" },
          { value: "top-center", label: "Atas tengah" },
          { value: "top-right", label: "Atas kanan" },
          { value: "top-left", label: "Atas kiri" },
        ],
      },
      { type: "text", name: "format", label: "Format", default: "{n}", help: "Pakai {n} untuk nomor dan {total} untuk jumlah halaman, contoh: Halaman {n} dari {total}" },
      { type: "number", name: "start", label: "Mulai dari nomor", min: 0, max: 9999, default: 1 },
      { type: "number", name: "font_size", label: "Ukuran huruf", min: 6, max: 48, default: 11 },
      { ...pagesField, help: "Misalnya 2- untuk melewati halaman sampul." },
    ],
    actionLabel: "Tambah Nomor Halaman", result: "file",
  },
  watermark: {
    id: "watermark", endpoint: "/api/watermark", ...PDF, fileField: "file", livePreview: "watermark",
    fields: [
      {
        type: "select", name: "_mode", label: "Jenis watermark", default: "text",
        options: [
          { value: "text", label: "Teks" },
          { value: "image", label: "Gambar / logo" },
        ],
      },
      { type: "text", name: "text", label: "Teks watermark", placeholder: "contoh: RAHASIA", required: true, showIf: { field: "_mode", equals: ["text"] } },
      { type: "number", name: "font_size", label: "Ukuran huruf", min: 8, max: 200, default: 48, showIf: { field: "_mode", equals: ["text"] } },
      { type: "number", name: "angle", label: "Kemiringan (derajat)", min: -360, max: 360, default: 45, showIf: { field: "_mode", equals: ["text"] } },
      { type: "color", name: "color", label: "Warna", default: "#808080", showIf: { field: "_mode", equals: ["text"] } },
      { type: "file", name: "image", label: "Gambar watermark", accept: IMAGES.accept, required: true, showIf: { field: "_mode", equals: ["image"] } },
      { type: "percent", name: "scale", label: "Ukuran gambar", default: 50, min: 5, showIf: { field: "_mode", equals: ["image"] } },
      { type: "percent", name: "opacity", label: "Transparansi (makin kecil makin samar)", default: 25, min: 5 },
      pagesField,
    ],
    actionLabel: "Tambah Watermark", result: "file",
  },
  redact: {
    id: "redact", endpoint: "/api/redact", ...PDF, fileField: "file",
    fields: [
      {
        type: "textarea", name: "terms", label: "Teks yang disensor", required: true,
        placeholder: "Satu per baris, contoh:\n2306123456\n081234567890",
        help: "Teks akan dihapus permanen dari file, bukan sekadar ditutupi.",
      },
      { type: "color", name: "fill_color", label: "Warna kotak sensor", default: "#000000" },
    ],
    actionLabel: "Sensor PDF", result: "file",
  },
  sign: {
    id: "sign", endpoint: "/api/sign", ...PDF, fileField: "file", livePreview: "sign",
    fields: [
      { type: "file", name: "signature", label: "Gambar tanda tangan", accept: IMAGES.accept, required: true, help: "PNG transparan paling bagus. Foto tanda tangan di kertas putih juga bisa." },
      { type: "number", name: "page", label: "Halaman", min: 1, max: 9999, default: 1 },
      { type: "percent", name: "x", label: "Posisi dari kiri", default: 60, max: 99 },
      { type: "percent", name: "y", label: "Posisi dari atas", default: 80, max: 99 },
      { type: "percent", name: "width", label: "Lebar tanda tangan", default: 25, min: 5 },
      { type: "checkbox", name: "remove_background", label: "Hapus latar putih", default: true },
    ],
    actionLabel: "Tempel Tanda Tangan", result: "file",
  },
  protect: {
    id: "protect", endpoint: "/api/protect", ...PDF, fileField: "file",
    fields: [
      { type: "password", name: "password", label: "Password", required: true, minLength: 4 },
      { type: "checkbox", name: "allow_print", label: "Izinkan mencetak", default: true },
      { type: "checkbox", name: "allow_copy", label: "Izinkan menyalin teks", default: false },
    ],
    actionLabel: "Kunci PDF", result: "file",
  },
  unlock: {
    id: "unlock", endpoint: "/api/unlock", ...PDF, fileField: "file",
    fields: [{ type: "password", name: "password", label: "Password PDF", required: true }],
    actionLabel: "Buka Kunci", result: "file",
  },
  compare: {
    id: "compare", endpoint: "/api/compare", ...PDF,
    slots: [
      { name: "file_a", label: "Versi lama" },
      { name: "file_b", label: "Versi baru" },
    ],
    fields: [], actionLabel: "Bandingkan", result: "compare",
  },
};
