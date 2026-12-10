"use client";

import { useEffect, useRef, useState } from "react";
import { formatBytes } from "@/lib/api";

// Preview hasil SEBELUM diunduh. Semua digambar di browser user,
// jadi tidak menambah beban server.

const MAX_PAGES = 8; // batasi supaya ringan di HP
const THUMB_WIDTH = 360; // lebar render (px) sebelum diperkecil lewat CSS

type PdfJs = typeof import("pdfjs-dist");
let pdfjsPromise: Promise<PdfJs> | null = null;

/** Muat pdf.js hanya saat dibutuhkan (lazy load), supaya halaman awal tetap cepat. */
function loadPdfJs(): Promise<PdfJs> {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
      return pdfjs;
    });
  }
  return pdfjsPromise;
}

export function ResultPreview({ blob, filename }: { blob: Blob; filename: string }) {
  const name = filename.toLowerCase();
  if (name.endsWith(".pdf") || blob.type === "application/pdf") return <PdfPreview blob={blob} />;
  if (name.endsWith(".jpg") || name.endsWith(".jpeg") || blob.type.startsWith("image/")) return <ImagePreview blob={blob} />;
  if (name.endsWith(".zip") || blob.type === "application/zip") return <ZipPreview blob={blob} />;
  return null;
}

// ---------- PDF ----------

function PdfPreview({ blob, maxPages = MAX_PAGES, compact = false }: { blob: Blob; maxPages?: number; compact?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [info, setInfo] = useState<{ total: number; shown: number } | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let doc: import("pdfjs-dist").PDFDocumentProxy | null = null;
    let task: { destroy: () => Promise<void> } | null = null;
    const container = containerRef.current;

    (async () => {
      try {
        const pdfjs = await loadPdfJs();
        const data = new Uint8Array(await blob.arrayBuffer());
        const loading = pdfjs.getDocument({ data });
        task = loading;
        doc = await loading.promise;
        const shown = Math.min(doc.numPages, maxPages);
        if (cancelled || !container) return;
        container.replaceChildren();
        setInfo({ total: doc.numPages, shown });

        for (let i = 1; i <= shown; i++) {
          const page = await doc.getPage(i);
          const base = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale: THUMB_WIDTH / base.width });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          canvas.className = "block h-auto w-full bg-white";

          const figure = document.createElement("figure");
          figure.className = "overflow-hidden rounded-lg border border-border bg-surface shadow-sm";
          figure.appendChild(canvas);
          if (!compact) {
            const caption = document.createElement("figcaption");
            caption.className = "border-t border-border px-2 py-1 text-center text-xs text-muted";
            caption.textContent = `Halaman ${i}`;
            figure.appendChild(caption);
          }
          if (cancelled) return;
          container.appendChild(figure);
          await page.render({ canvas, viewport }).promise;
        }
      } catch (e) {
        if (cancelled) return;
        const name = (e as { name?: string }).name;
        setMessage(
          name === "PasswordException"
            ? "PDF ini sudah dikunci password, jadi isinya tidak bisa ditampilkan. Itu tandanya kunci berhasil."
            : "Preview tidak bisa ditampilkan, tapi file hasilnya tetap bisa diunduh.",
        );
      }
    })();

    return () => {
      cancelled = true;
      void task?.destroy();
    };
  }, [blob, maxPages, compact]);

  if (message) return <PreviewNote>{message}</PreviewNote>;

  return (
    <div>
      {!info && <div className={`aspect-[3/4] animate-pulse rounded-lg bg-surface-2 ${compact ? "" : "w-40"}`} />}
      {/* Kanvas halaman ditambahkan langsung ke div ini oleh pdf.js (bukan lewat React) */}
      <div ref={containerRef} className={compact ? "" : "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"} />
      {!compact && info && info.total > info.shown && (
        <p className="mt-3 text-center text-xs text-muted">
          Menampilkan {info.shown} dari {info.total} halaman.
        </p>
      )}
    </div>
  );
}

// ---------- Gambar ----------

function ImagePreview({ blob }: { blob: Blob }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  if (!url) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="Preview hasil" className="mx-auto max-h-[480px] w-auto rounded-lg border border-border" />;
}

// ---------- ZIP (hasil Pisah PDF / PDF ke JPG) ----------

type ZipItem = { name: string; size: number; blob: Blob };

function ZipPreview({ blob }: { blob: Blob }) {
  const [items, setItems] = useState<ZipItem[] | null>(null);
  const [total, setTotal] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const JSZip = (await import("jszip")).default;
        const zip = await JSZip.loadAsync(blob);
        const files = Object.values(zip.files).filter((f) => !f.dir);
        const list: ZipItem[] = [];
        for (const f of files.slice(0, MAX_PAGES)) {
          const data = await f.async("blob");
          const type = f.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg";
          list.push({ name: f.name, size: data.size, blob: new Blob([data], { type }) });
        }
        if (!cancelled) {
          setTotal(files.length);
          setItems(list);
        }
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [blob]);

  if (failed) return <PreviewNote>Isi ZIP tidak bisa ditampilkan, tapi file tetap bisa diunduh.</PreviewNote>;
  if (!items) return <div className="h-40 animate-pulse rounded-lg bg-surface-2" />;

  return (
    <div>
      <p className="mb-3 text-sm text-muted">File ZIP berisi {total} file:</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <figure key={item.name} className="overflow-hidden rounded-lg border border-border bg-surface">
            <div className="bg-white">
              {item.blob.type === "application/pdf" ? (
                <PdfPreview blob={item.blob} maxPages={1} compact />
              ) : (
                <ZipImage blob={item.blob} />
              )}
            </div>
            <figcaption className="border-t border-border px-2 py-1.5 text-xs">
              <span className="block truncate font-medium">{item.name}</span>
              <span className="text-muted">{formatBytes(item.size)}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {total > items.length && (
        <p className="mt-3 text-center text-xs text-muted">dan {total - items.length} file lainnya.</p>
      )}
    </div>
  );
}

function ZipImage({ blob }: { blob: Blob }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt="" className="block h-auto w-full" /> : null;
}

function PreviewNote({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-border bg-surface-2 px-4 py-6 text-center text-sm text-muted">{children}</p>;
}
