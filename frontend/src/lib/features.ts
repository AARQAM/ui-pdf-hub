export type FeatureIcon =
  | "merge"
  | "split"
  | "organize"
  | "rotate"
  | "crop"
  | "compress"
  | "ocr"
  | "pdfa"
  | "repair"
  | "image-to-pdf"
  | "pdf-to-jpg"
  | "office-to-pdf"
  | "page-numbers"
  | "watermark"
  | "redact"
  | "sign"
  | "protect"
  | "unlock"
  | "compare";

export type Feature = {
  id: string;
  name: string;
  description: string;
  icon: FeatureIcon;
  /** Fitur "kalau masih ada waktu" di spesifikasi */
  extra?: boolean;
};

export type Category = {
  id: string;
  name: string;
  features: Feature[];
};

// Kategori mengikuti pengelompokan di API.md
export const categories: Category[] = [
  {
    id: "atur",
    name: "Atur PDF",
    features: [
      { id: "merge", name: "Gabung PDF", description: "Satukan beberapa PDF menjadi satu file sesuai urutan.", icon: "merge" },
      { id: "split", name: "Pisah PDF", description: "Pecah per halaman atau rentang, hasilnya dalam ZIP.", icon: "split" },
      { id: "organize", name: "Atur Halaman", description: "Urutkan, hapus, atau gandakan halaman.", icon: "organize" },
      { id: "rotate", name: "Putar PDF", description: "Putar halaman 90°, 180°, atau 270°.", icon: "rotate" },
      { id: "crop", name: "Crop PDF", description: "Potong area halaman yang ingin disimpan.", icon: "crop" },
    ],
  },
  {
    id: "optimasi",
    name: "Optimasi",
    features: [
      { id: "compress", name: "Kompres PDF", description: "Perkecil ukuran file dengan tiga tingkat kompresi.", icon: "compress" },
      { id: "ocr", name: "OCR PDF", description: "Ubah PDF hasil scan menjadi teks yang bisa dicari.", icon: "ocr" },
      { id: "pdfa", name: "PDF ke PDF/A", description: "Format arsip jangka panjang.", icon: "pdfa", extra: true },
      { id: "repair", name: "Perbaiki PDF", description: "Coba pulihkan PDF yang rusak.", icon: "repair", extra: true },
    ],
  },
  {
    id: "konversi",
    name: "Konversi",
    features: [
      { id: "image-to-pdf", name: "Gambar ke PDF", description: "JPG, PNG, dan format lain menjadi satu PDF.", icon: "image-to-pdf" },
      { id: "pdf-to-jpg", name: "PDF ke JPG", description: "Setiap halaman menjadi gambar JPG.", icon: "pdf-to-jpg" },
      { id: "office-to-pdf", name: "Word/Excel/PPT ke PDF", description: "Ubah dokumen Office menjadi PDF.", icon: "office-to-pdf" },
    ],
  },
  {
    id: "edit",
    name: "Edit",
    features: [
      { id: "page-numbers", name: "Nomor Halaman", description: "Tambah nomor halaman dengan format sendiri.", icon: "page-numbers" },
      { id: "watermark", name: "Watermark", description: "Tempel teks atau logo di setiap halaman.", icon: "watermark" },
      { id: "redact", name: "Sensor PDF", description: "Hapus teks sensitif secara permanen.", icon: "redact" },
      { id: "sign", name: "Tanda Tangan", description: "Tempel gambar tanda tangan ke dokumen.", icon: "sign", extra: true },
    ],
  },
  {
    id: "keamanan",
    name: "Keamanan",
    features: [
      { id: "protect", name: "Kunci PDF", description: "Lindungi PDF dengan password (AES-256).", icon: "protect" },
      { id: "unlock", name: "Buka Kunci PDF", description: "Hapus password dari PDF yang kamu miliki.", icon: "unlock" },
    ],
  },
  {
    id: "bandingkan",
    name: "Bandingkan",
    features: [
      { id: "compare", name: "Bandingkan PDF", description: "Lihat perbedaan teks antara dua versi.", icon: "compare", extra: true },
    ],
  },
];

export const totalFeatures = categories.reduce((n, c) => n + c.features.length, 0);
