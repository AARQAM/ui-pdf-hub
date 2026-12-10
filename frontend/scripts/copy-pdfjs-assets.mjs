// Menyalin file pendukung pdf.js (wasm untuk dekode gambar, font standar, cmap)
// dari node_modules ke public/pdfjs/ supaya bisa diunduh browser saat dibutuhkan.
// Dijalankan otomatis sebelum `npm run dev` dan `npm run build` (lihat package.json),
// jadi versinya selalu sama dengan pdfjs-dist yang terpasang. Folder hasilnya tidak di-commit.
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const src = dirname(require.resolve("pdfjs-dist/package.json"));
const dest = join(process.cwd(), "public", "pdfjs");

if (existsSync(dest)) rmSync(dest, { recursive: true });
for (const dir of ["wasm", "standard_fonts", "cmaps"]) {
  cpSync(join(src, dir), join(dest, dir), { recursive: true });
}
console.log("pdf.js assets disalin ke public/pdfjs/");
