"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { canvasPixelRatio, isLowEndDevice } from "@/lib/device";
import { openPdf, type PdfDoc } from "@/lib/pdfjs";
import type { LiveKind } from "@/lib/tools";
import type { Values } from "./OptionFields";

/*
  Preview langsung SEBELUM file dikirim ke server.

  Cara kerja (supaya ringan):
  1. Hanya SATU halaman PDF yang digambar ke kanvas, dan hanya digambar ulang
     saat file atau nomor halaman berubah.
  2. Watermark, nomor halaman, tanda tangan, dan area crop adalah elemen HTML
     biasa di atas kanvas. Saat opsi diubah atau kotak digeser, yang berubah
     hanya CSS, bukan gambar PDF-nya.
  3. Ukuran memakai satuan cqw (persen lebar kotak preview), jadi otomatis pas
     di HP, tablet, maupun desktop tanpa perlu dihitung ulang.

  Posisi memakai pecahan dari kiri-atas halaman, sama seperti backend
  (lihat backend/docs/API.md), jadi yang terlihat di sini = yang dikirim ke server.
*/

type Patch = Record<string, number>;
type Box = { x: number; y: number; w: number; h: number };
type DragMode = "move" | "nw" | "ne" | "sw" | "se";

// Batas ukuran file untuk preview langsung (MB). File lebih besar tetap bisa diproses.
const MAX_MB_LOW_END = 40;
const MAX_MB = 150;
// Konstanta yang sama dengan backend (app/services/edit.py)
const PAGE_NUMBER_MARGIN = 28;
const DEFAULT_SIGNATURE_RATIO = 0.4;
const FONT = "Helvetica, Arial, sans-serif";

export function LivePreview({
  kind,
  file,
  values,
  onPatch,
}: {
  kind: LiveKind;
  file: File;
  values: Values;
  onPatch: (patch: Patch) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [doc, setDoc] = useState<PdfDoc | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error" | "locked" | "too-big">("loading");
  const [dragging, setDragging] = useState(false);

  const tooBig = file.size > (isLowEndDevice() ? MAX_MB_LOW_END : MAX_MB) * 1024 * 1024;

  // 1) Buka PDF sekali per file. Ditutup lagi saat file diganti atau halaman ditinggalkan.
  useEffect(() => {
    if (tooBig) {
      setStatus("too-big");
      return;
    }
    let cancelled = false;
    let task: Awaited<ReturnType<typeof openPdf>> | null = null;
    setStatus("loading");
    setDoc(null);
    (async () => {
      try {
        task = await openPdf(file);
        const opened = await task.promise;
        if (!cancelled) setDoc(opened);
      } catch (e) {
        if (!cancelled) setStatus((e as { name?: string }).name === "PasswordException" ? "locked" : "error");
      }
    })();
    return () => {
      cancelled = true;
      void task?.destroy();
    };
  }, [file, tooBig]);

  const pageCount = doc?.numPages ?? 0;
  const wantedPage = kind === "sign" ? Math.floor(Number(values.page)) || 1 : 1;
  const pageNo = pageCount ? Math.min(Math.max(1, wantedPage), pageCount) : 1;

  // 2) Gambar satu halaman. Diberi jeda singkat supaya mengetik nomor halaman tidak memicu banyak render.
  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    let renderTask: { promise: Promise<void>; cancel: () => void } | null = null;
    const timer = setTimeout(async () => {
      try {
        const page = await doc.getPage(pageNo);
        const base = page.getViewport({ scale: 1 });
        // Lebar yang benar-benar tampil di layar (dibatasi 70% tinggi layar), jangan lebih.
        const maxByHeight = window.innerHeight * 0.7 * (base.width / base.height);
        const cssWidth = Math.min(wrapRef.current?.clientWidth || 600, maxByHeight, 900);
        const viewport = page.getViewport({ scale: (cssWidth * canvasPixelRatio()) / base.width });
        const canvas = canvasRef.current;
        if (cancelled || !canvas) return;
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        renderTask = page.render({ canvas, viewport });
        await renderTask.promise;
        page.cleanup();
        if (!cancelled) {
          setSize({ w: base.width, h: base.height });
          setStatus("ready");
        }
      } catch (e) {
        if (!cancelled && (e as { name?: string }).name !== "RenderingCancelledException") setStatus("error");
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      renderTask?.cancel();
    };
  }, [doc, pageNo]);

  // URL sementara untuk gambar tanda tangan / logo watermark
  const imageFile = kind === "sign" ? values.signature : kind === "watermark" && values._mode === "image" ? values.image : null;
  const imageUrl = useObjectUrl(imageFile instanceof File ? imageFile : null);
  const [imageRatio, setImageRatio] = useState(DEFAULT_SIGNATURE_RATIO);
  useEffect(() => setImageRatio(DEFAULT_SIGNATURE_RATIO), [imageUrl]);

  if (status === "too-big" || status === "locked" || status === "error") {
    return (
      <p className="rounded-xl border border-border bg-surface-2 px-4 py-5 text-center text-sm text-muted">
        {status === "too-big"
          ? "Preview langsung dimatikan untuk file sebesar ini supaya perangkatmu tetap ringan. File tetap bisa diproses."
          : status === "locked"
            ? "PDF ini dikunci password, jadi preview langsung tidak bisa ditampilkan."
            : "Preview langsung tidak bisa ditampilkan untuk file ini, tapi file tetap bisa diproses."}
      </p>
    );
  }

  const W = size?.w ?? 595;
  const H = size?.h ?? 842;
  /** Ubah ukuran dalam point PDF ke satuan CSS yang ikut lebar kotak preview. */
  const pt = (v: number) => `${(v / W) * 100}cqw`;
  const num = (name: string) => Number(values[name]) || 0;

  // ---------- Kotak yang bisa digeser (Tanda Tangan & Crop) ----------
  const signHeightPct = (widthPct: number) => Math.min(((widthPct / 100) * W * imageRatio * 100) / H, 100);
  const box: Box | null =
    kind === "sign"
      ? { x: num("x"), y: num("y"), w: num("width"), h: signHeightPct(num("width")) }
      : kind === "crop"
        ? { x: num("x"), y: num("y"), w: num("width"), h: num("height") }
        : null;

  function computePatch(mode: DragMode, start: Box, dx: number, dy: number): Patch {
    const clamp = (v: number, lo: number, hi: number) => Math.round(Math.min(Math.max(v, lo), Math.max(lo, hi)));
    if (mode === "move") {
      return {
        x: clamp(start.x + dx, 0, Math.min(99, 100 - start.w)),
        y: clamp(start.y + dy, 0, Math.min(99, 100 - start.h)),
      };
    }
    if (kind === "sign") {
      // Tanda tangan menjaga rasio gambar, jadi cukup ubah lebarnya.
      const grow = mode.includes("e") ? dx : -dx;
      const width = clamp(start.w + grow, 5, 100 - start.x);
      return mode.includes("w") ? { width, x: clamp(start.x + start.w - width, 0, 99) } : { width };
    }
    // Crop: setiap sudut menggeser dua sisinya.
    const patch: Patch = {};
    if (mode.includes("e")) patch.width = clamp(start.w + dx, 1, 100 - start.x);
    if (mode.includes("w")) {
      const x = clamp(start.x + dx, 0, start.x + start.w - 1);
      patch.x = x;
      patch.width = start.x + start.w - x;
    }
    if (mode.includes("s")) patch.height = clamp(start.h + dy, 1, 100 - start.y);
    if (mode.includes("n")) {
      const y = clamp(start.y + dy, 0, start.y + start.h - 1);
      patch.y = y;
      patch.height = start.y + start.h - y;
    }
    return patch;
  }

  function startDrag(e: ReactPointerEvent, mode: DragMode) {
    if (!box || !stageRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = stageRef.current.getBoundingClientRect();
    const start = { ...box };
    const origin = { x: e.clientX, y: e.clientY };
    let frame = 0;
    let latest: PointerEvent | null = null;
    setDragging(true);

    // requestAnimationFrame: paling banyak satu pembaruan per frame layar, hemat CPU di HP.
    const move = (ev: PointerEvent) => {
      latest = ev;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!latest) return;
        const dx = ((latest.clientX - origin.x) / rect.width) * 100;
        const dy = ((latest.clientY - origin.y) / rect.height) * 100;
        onPatch(computePatch(mode, start, dx, dy));
      });
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      setDragging(false);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  }

  // Bisa juga digeser pakai keyboard (panah = 1%, Shift + panah = 5%)
  function onKeyDown(e: ReactKeyboardEvent) {
    if (!box) return;
    const step = e.shiftKey ? 5 : 1;
    const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!delta) return;
    e.preventDefault();
    onPatch(computePatch("move", box, delta[0], delta[1]));
  }

  // ---------- Lapisan di atas halaman ----------
  let overlay: ReactNode = null;
  let hint = "";

  if (kind === "watermark") {
    const opacity = num("opacity") / 100;
    if (values._mode === "image") {
      const scale = num("scale") / 100;
      hint = imageUrl ? "Perkiraan posisi dan ukuran logo." : "Pilih gambar watermark untuk melihat preview.";
      overlay = imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt=""
          className="absolute object-contain"
          style={{ left: `${((1 - scale) / 2) * 100}%`, top: `${((1 - scale) / 2) * 100}%`, width: `${scale * 100}%`, height: `${scale * 100}%`, opacity }}
        />
      );
    } else {
      const text = String(values.text ?? "").trim();
      hint = text ? "Perkiraan tampilan watermark. Jenis huruf hasil akhir bisa sedikit berbeda." : "Ketik teks watermark untuk melihat preview.";
      overlay = text && (
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 whitespace-nowrap"
          style={{
            transform: `translate(-50%, -50%) rotate(${-num("angle")}deg)`,
            fontSize: pt(num("font_size") || 48),
            fontFamily: FONT,
            lineHeight: 1,
            color: String(values.color || "#808080"),
            opacity,
          }}
        >
          {text}
        </div>
      );
    }
  }

  if (kind === "page-numbers") {
    const fontSize = num("font_size") || 11;
    const start = Math.floor(num("start"));
    const [vertical, horizontal] = String(values.position || "bottom-center").split("-");
    const format = String(values.format || "{n}");
    const label = format.replaceAll("{n}", String(start)).replaceAll("{total}", String(start + Math.max(pageCount, 1) - 1));
    hint = "Contoh nomor pada halaman pertama yang diberi nomor.";
    overlay = (
      <div
        className="pointer-events-none absolute whitespace-nowrap text-black"
        style={{
          left: pt(PAGE_NUMBER_MARGIN),
          right: pt(PAGE_NUMBER_MARGIN),
          top: vertical === "top" ? pt(PAGE_NUMBER_MARGIN) : pt(H - PAGE_NUMBER_MARGIN - fontSize * 2),
          fontSize: pt(fontSize),
          fontFamily: FONT,
          lineHeight: 1.2,
          textAlign: horizontal as CSSProperties["textAlign"],
        }}
      >
        <span className="rounded-sm bg-accent/40 outline outline-1 outline-accent-strong">{label}</span>
      </div>
    );
  }

  if (box) {
    const isCrop = kind === "crop";
    hint = isCrop
      ? "Geser kotak untuk memindahkan area, tarik sudutnya untuk mengubah ukuran."
      : imageUrl
        ? "Geser tanda tangan ke posisi yang diinginkan, tarik sudutnya untuk mengubah ukuran."
        : "Pilih gambar tanda tangan, lalu geser kotak ini ke posisi yang diinginkan.";
    const handles: DragMode[] = isCrop ? ["nw", "ne", "sw", "se"] : ["sw", "se"];
    overlay = (
      <div
        role="slider"
        tabIndex={0}
        aria-label={isCrop ? "Area crop" : "Posisi tanda tangan"}
        aria-valuetext={`${box.x}% dari kiri, ${box.y}% dari atas`}
        onPointerDown={(e) => startDrag(e, "move")}
        onKeyDown={onKeyDown}
        className={`absolute touch-none outline-2 outline-offset-0 ${dragging ? "cursor-grabbing" : "cursor-grab"} ${
          isCrop ? "outline outline-accent" : "outline-dashed outline-accent-strong"
        }`}
        style={{
          left: `${box.x}%`,
          top: `${box.y}%`,
          width: `${box.w}%`,
          height: `${box.h}%`,
          // Bagian di luar area crop digelapkan
          boxShadow: isCrop ? "0 0 0 9999px rgba(0,0,0,0.45)" : undefined,
        }}
      >
        {!isCrop &&
          (imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt=""
              draggable={false}
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth) setImageRatio(img.naturalHeight / img.naturalWidth);
              }}
              className="pointer-events-none h-full w-full object-contain"
              // "multiply" membuat latar putih menyatu dengan halaman, mirip opsi "Hapus latar putih"
              style={{ mixBlendMode: values.remove_background ? "multiply" : "normal" }}
            />
          ) : (
            <span className="grid h-full w-full place-items-center bg-accent/20 text-center font-semibold text-black/70" style={{ fontSize: "max(10px, 2.5cqw)" }}>
              Tanda tangan
            </span>
          ))}
        {handles.map((h) => (
          <span
            key={h}
            onPointerDown={(e) => startDrag(e, h)}
            aria-hidden="true"
            // Area sentuh 32px supaya mudah ditarik di HP, titik yang terlihat lebih kecil
            className={`absolute grid h-8 w-8 touch-none place-items-center ${h.includes("n") ? "-top-4" : "-bottom-4"} ${
              h.includes("w") ? "-left-4" : "-right-4"
            } ${h === "nw" || h === "se" ? "cursor-nwse-resize" : "cursor-nesw-resize"}`}
          >
            <span className="h-3.5 w-3.5 rounded-full border-2 border-white bg-accent-strong shadow" />
          </span>
        ))}
      </div>
    );
  }

  return (
    <section aria-label="Preview langsung" ref={wrapRef}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">Preview langsung</h3>
        {pageCount > 0 && (
          <span className="shrink-0 text-xs text-muted">
            Halaman {pageNo} dari {pageCount}
          </span>
        )}
      </div>
      <div
        ref={stageRef}
        className="relative mx-auto select-none overflow-hidden rounded-lg border border-border bg-white shadow-sm"
        style={{
          aspectRatio: `${W} / ${H}`,
          // Di layar pendek (HP mendatar, laptop kecil) halaman tidak lebih tinggi dari 70% layar
          width: `min(100%, calc(70svh * ${W / H}))`,
          containerType: "inline-size",
        }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        {status === "ready" && overlay}
        {status === "loading" && <div className="absolute inset-0 animate-pulse bg-surface-2" />}
      </div>
      {hint && <p className="mt-2 text-xs leading-relaxed text-muted">{hint}</p>}
    </section>
  );
}

/** Buat URL sementara untuk File, dan lepaskan lagi saat tidak dipakai (hemat memori). */
function useObjectUrl(file: File | null): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file) {
      setUrl(null);
      return;
    }
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return url;
}
