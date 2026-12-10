// Pemuat pdf.js bersama. Library ini besar (sekitar 1 MB), jadi baru diunduh
// saat benar-benar dibutuhkan (lazy load) dan hanya sekali per kunjungan.

export type PdfJs = typeof import("pdfjs-dist");
export type PdfDoc = import("pdfjs-dist").PDFDocumentProxy;

let pdfjsPromise: Promise<PdfJs> | null = null;

export function loadPdfJs(): Promise<PdfJs> {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
      return pdfjs;
    });
  }
  return pdfjsPromise;
}

/** Buka PDF dari Blob/File. Panggil destroy() setelah selesai supaya memori dilepas. */
export async function openPdf(blob: Blob) {
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await blob.arrayBuffer());
  return pdfjs.getDocument({
    data,
    // File pendukung di public/pdfjs/ (disalin oleh scripts/copy-pdfjs-assets.mjs).
    // Hanya diunduh browser kalau PDF-nya memang membutuhkan, jadi tidak membebani.
    wasmUrl: "/pdfjs/wasm/",
    standardFontDataUrl: "/pdfjs/standard_fonts/",
    cMapUrl: "/pdfjs/cmaps/",
    cMapPacked: true,
  });
}
