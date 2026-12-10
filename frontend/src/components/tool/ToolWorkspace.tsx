"use client";

import { useRef, useState } from "react";
import { ApiError, callTool, downloadBlob, formatBytes, type FileResult, type FormValue } from "@/lib/api";
import type { Tool } from "@/lib/tools";
import { CompareResult, type CompareData } from "./CompareResult";
import { Dropzone } from "./Dropzone";
import { LivePreview } from "./LivePreview";
import { ResultPreview } from "./ResultPreview";
import { initialValues, isVisible, OptionFields, type Values } from "./OptionFields";

type Phase =
  | { name: "idle" }
  | { name: "uploading"; percent: number }
  | { name: "processing" }
  | { name: "done-file"; result: FileResult }
  | { name: "done-compare"; data: CompareData }
  | { name: "error"; message: string };

export function ToolWorkspace({ tool }: { tool: Tool }) {
  const multiple = tool.fileField === "files";
  const [files, setFiles] = useState<File[]>([]);
  const [slotFiles, setSlotFiles] = useState<Record<string, File | null>>({});
  const [values, setValues] = useState<Values>(() => initialValues(tool.fields));
  const [phase, setPhase] = useState<Phase>({ name: "idle" });
  const abortRef = useRef<AbortController | null>(null);

  const busy = phase.name === "uploading" || phase.name === "processing";
  const done = phase.name === "done-file" || phase.name === "done-compare";

  function addFiles(newFiles: File[]) {
    setFiles((prev) => (multiple ? [...prev, ...newFiles] : newFiles.slice(0, 1)));
    if (phase.name === "error") setPhase({ name: "idle" });
  }

  function move(index: number, delta: number) {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function validate(): string | null {
    if (tool.slots) {
      const missing = tool.slots.find((s) => !slotFiles[s.name]);
      if (missing) return `Pilih file untuk "${missing.label}".`;
    } else {
      const min = tool.minFiles ?? 1;
      if (files.length < min) return min > 1 ? `Pilih minimal ${min} file.` : "Pilih file terlebih dahulu.";
    }
    for (const f of tool.fields) {
      if (!isVisible(f, values)) continue;
      const v = values[f.name];
      if ("required" in f && f.required && (v === null || v === "" || v === undefined)) {
        return `Isi "${f.label}" terlebih dahulu.`;
      }
      if (f.type === "password" && f.minLength && String(v).length < f.minLength) {
        return `"${f.label}" minimal ${f.minLength} karakter.`;
      }
    }
    return null;
  }

  function buildFields(): Record<string, FormValue> {
    const fields: Record<string, FormValue> = {};
    if (tool.slots) {
      for (const s of tool.slots) fields[s.name] = slotFiles[s.name];
    } else {
      fields[tool.fileField ?? "file"] = multiple ? files : files[0];
    }
    for (const f of tool.fields) {
      // Field dengan awalan "_" hanya untuk tampilan, tidak dikirim ke backend
      if (f.name.startsWith("_") || !isVisible(f, values)) continue;
      const v = values[f.name];
      if (v === null || v === undefined || v === "") continue;
      if (v instanceof File) fields[f.name] = v;
      else if (f.type === "percent") fields[f.name] = String(Number(v) / 100);
      else fields[f.name] = String(v);
    }
    return fields;
  }

  async function submit() {
    const error = validate();
    if (error) {
      setPhase({ name: "error", message: error });
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase({ name: "uploading", percent: 0 });
    try {
      const result = await callTool(
        tool.endpoint,
        buildFields(),
        (percent) => setPhase(percent >= 100 ? { name: "processing" } : { name: "uploading", percent }),
        controller.signal,
      );
      if (result.kind === "json") {
        setPhase({ name: "done-compare", data: result.data as CompareData });
      } else {
        // Tidak langsung diunduh: user melihat preview dulu, lalu menekan "Unduh".
        setPhase({ name: "done-file", result });
      }
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Terjadi kesalahan yang tidak terduga.";
      setPhase({ name: "error", message });
    } finally {
      abortRef.current = null;
    }
  }

  function reset() {
    setFiles([]);
    setSlotFiles({});
    setValues(initialValues(tool.fields));
    setPhase({ name: "idle" });
  }

  // ---------- Tampilan hasil ----------
  if (phase.name === "done-file") {
    const { result } = phase;
    const saved = result.headers["x-saved-percent"];
    const original = result.headers["x-original-size"];
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent text-on-accent">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m5 12 5 5L20 7" />
              </svg>
            </span>
            <div className="min-w-0">
              <h2 className="text-lg font-bold">Selesai! Cek hasilnya di bawah.</h2>
              <p className="break-all text-sm text-muted">
                {result.filename} · {formatBytes(result.blob.size)}
              </p>
              {saved !== undefined && original && (
                <p className="mt-1 text-sm">
                  {Number(saved) > 0
                    ? `Ukuran berkurang ${saved}% (dari ${formatBytes(Number(original))}).`
                    : "File ini sudah optimal, ukurannya tidak bisa diperkecil lagi."}
                </p>
              )}
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => downloadBlob(result.blob, result.filename)}
              className="rounded-xl bg-accent px-6 py-3 font-semibold text-on-accent transition hover:bg-accent-strong"
            >
              Unduh
            </button>
            <button
              type="button"
              onClick={reset}
              className="rounded-xl border border-border px-6 py-3 font-semibold transition hover:bg-surface-2"
            >
              Proses file lain
            </button>
          </div>
        </div>

        <section aria-label="Preview hasil">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted">Preview hasil</h3>
          <ResultPreview blob={result.blob} filename={result.filename} />
        </section>
      </div>
    );
  }

  if (phase.name === "done-compare") {
    return (
      <div>
        <CompareResult data={phase.data} />
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-xl border border-border px-6 py-3 font-semibold transition hover:bg-surface-2"
        >
          Bandingkan file lain
        </button>
      </div>
    );
  }

  // ---------- Form ----------
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        {tool.slots ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {tool.slots.map((slot) => (
              <div key={slot.name}>
                <p className="mb-2 text-sm font-semibold">{slot.label}</p>
                {slotFiles[slot.name] ? (
                  <FileRow file={slotFiles[slot.name]!} onRemove={() => setSlotFiles((p) => ({ ...p, [slot.name]: null }))} />
                ) : (
                  <Dropzone
                    compact
                    accept={tool.accept}
                    acceptLabel={tool.acceptLabel}
                    multiple={false}
                    onFiles={(f) => setSlotFiles((p) => ({ ...p, [slot.name]: f[0] }))}
                  />
                )}
              </div>
            ))}
          </div>
        ) : (
          <>
            {(multiple || files.length === 0) && (
              <Dropzone
                compact={files.length > 0}
                accept={tool.accept}
                acceptLabel={tool.acceptLabel}
                multiple={multiple}
                onFiles={addFiles}
                label={files.length > 0 ? "Tambah file lain" : undefined}
              />
            )}
            {files.length > 0 && (
              <ul className="space-y-2">
                {files.map((file, i) => (
                  <li key={`${file.name}-${i}`}>
                    <FileRow
                      file={file}
                      index={multiple ? i + 1 : undefined}
                      onRemove={() => setFiles((p) => p.filter((_, j) => j !== i))}
                      onUp={multiple && i > 0 ? () => move(i, -1) : undefined}
                      onDown={multiple && i < files.length - 1 ? () => move(i, 1) : undefined}
                    />
                  </li>
                ))}
              </ul>
            )}
            {tool.livePreview && files[0] && (
              <LivePreview
                kind={tool.livePreview}
                file={files[0]}
                values={values}
                onPatch={(patch) => setValues((v) => ({ ...v, ...patch }))}
              />
            )}
          </>
        )}
      </div>

      <aside className="h-fit rounded-2xl border border-border bg-surface p-5 lg:sticky lg:top-24">
        {tool.fields.length > 0 ? (
          <OptionFields
            fields={tool.fields}
            values={values}
            onChange={(name, value) => setValues((v) => ({ ...v, [name]: value }))}
          />
        ) : (
          <p className="text-sm text-muted">Tidak ada pengaturan tambahan. Pilih file lalu tekan tombol di bawah.</p>
        )}

        {phase.name === "error" && (
          <p role="alert" className="mt-5 rounded-lg border border-red-300 bg-red-50 px-3 py-2.5 text-sm text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            {phase.message}
          </p>
        )}

        <button
          type="button"
          disabled={busy || done}
          onClick={submit}
          className="mt-5 w-full rounded-xl bg-accent px-5 py-3.5 font-semibold text-on-accent transition hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
        >
          {phase.name === "uploading"
            ? `Mengunggah ${phase.percent}%`
            : phase.name === "processing"
              ? "Memproses..."
              : tool.actionLabel}
        </button>

        {busy && (
          <div className="mt-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div
                className={`h-full rounded-full bg-accent-strong transition-all ${phase.name === "processing" ? "w-full animate-pulse" : ""}`}
                style={phase.name === "uploading" ? { width: `${phase.percent}%` } : undefined}
              />
            </div>
            {phase.name === "processing" && tool.slow && (
              <p className="mt-2 text-xs text-muted">Proses ini bisa memakan waktu hingga satu menit untuk file besar.</p>
            )}
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="mt-2 text-xs font-medium text-muted underline underline-offset-2 hover:text-fg"
            >
              Batalkan
            </button>
          </div>
        )}

        <p className="mt-4 text-xs leading-relaxed text-muted">
          File diproses di server lalu langsung dihapus. Tidak ada file yang disimpan.
        </p>
      </aside>
    </div>
  );
}

function FileRow({
  file,
  index,
  onRemove,
  onUp,
  onDown,
}: {
  file: File;
  index?: number;
  onRemove: () => void;
  onUp?: () => void;
  onDown?: () => void;
}) {
  const btn = "grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-fg disabled:opacity-30";
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
      {index !== undefined && <span className="w-5 text-sm font-semibold text-muted">{index}</span>}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{file.name}</p>
        <p className="text-xs text-muted">{formatBytes(file.size)}</p>
      </div>
      {(onUp || onDown) !== undefined && (
        <>
          <button type="button" aria-label="Naikkan" disabled={!onUp} onClick={onUp} className={btn}>
            ↑
          </button>
          <button type="button" aria-label="Turunkan" disabled={!onDown} onClick={onDown} className={btn}>
            ↓
          </button>
        </>
      )}
      <button type="button" aria-label="Hapus file" onClick={onRemove} className={btn}>
        ✕
      </button>
    </div>
  );
}
