// Lapisan penghubung ke backend FastAPI.
// Semua halaman alat memanggil backend lewat fungsi di file ini saja.

import { clearToken, getToken } from "./auth";
import { API_URL } from "./config";

export { API_URL };

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export type FileResult = {
  kind: "file";
  blob: Blob;
  filename: string;
  headers: Record<string, string>;
};

export type JsonResult = {
  kind: "json";
  data: unknown;
};

export type ToolResult = FileResult | JsonResult;

export type FormValue = string | Blob | File | (File | Blob)[] | null | undefined;

function filenameFromDisposition(disposition: string | null, fallback: string): string {
  if (!disposition) return fallback;
  const star = disposition.match(/filename\*=(?:UTF-8'')?([^;]+)/i);
  if (star) return decodeURIComponent(star[1].replace(/"/g, ""));
  const plain = disposition.match(/filename="?([^";]+)"?/i);
  return plain ? plain[1] : fallback;
}

function parseHeaders(raw: string): Record<string, string> {
  const headers: Record<string, string> = {};
  raw
    .trim()
    .split(/[\r\n]+/)
    .forEach((line) => {
      const idx = line.indexOf(":");
      if (idx > 0) headers[line.slice(0, idx).trim().toLowerCase()] = line.slice(idx + 1).trim();
    });
  return headers;
}

/**
 * Kirim form ke endpoint backend.
 * Memakai XMLHttpRequest (bukan fetch) supaya bisa menampilkan progress upload.
 */
export function callTool(
  endpoint: string,
  fields: Record<string, FormValue>,
  onUploadProgress?: (percent: number) => void,
  signal?: AbortSignal,
): Promise<ToolResult> {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) value.forEach((v) => form.append(key, v));
    else form.append(key, value);
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_URL}${endpoint}`);
    xhr.responseType = "blob";
    // Token login SSO UI (kalau ada) dikirim di setiap request alat
    const token = getToken();
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onUploadProgress) onUploadProgress(Math.round((e.loaded / e.total) * 100));
    };
    // Upload selesai, sekarang server sedang memproses
    xhr.upload.onload = () => onUploadProgress?.(100);

    xhr.onload = async () => {
      const headers = parseHeaders(xhr.getAllResponseHeaders());
      const blob = xhr.response as Blob;
      const type = headers["content-type"] ?? "";

      if (xhr.status < 200 || xhr.status >= 300) {
        let message = `Terjadi kesalahan (kode ${xhr.status}).`;
        try {
          const body = JSON.parse(await blob.text());
          if (typeof body.detail === "string") message = body.detail;
        } catch {}
        if (xhr.status === 401) clearToken(); // token habis/tidak valid -> minta login ulang
        reject(new ApiError(message, xhr.status));
        return;
      }

      if (type.includes("application/json")) {
        resolve({ kind: "json", data: JSON.parse(await blob.text()) });
        return;
      }

      resolve({
        kind: "file",
        blob,
        filename: filenameFromDisposition(headers["content-disposition"] ?? null, "hasil"),
        headers,
      });
    };

    xhr.onerror = () =>
      reject(
        new ApiError(
          "Tidak bisa terhubung ke server. Periksa koneksi internet, atau server sedang menyala, tunggu sebentar lalu coba lagi.",
          0,
        ),
      );
    xhr.ontimeout = () => reject(new ApiError("Server terlalu lama merespons.", 0));

    signal?.addEventListener("abort", () => {
      xhr.abort();
      reject(new ApiError("Proses dibatalkan.", 0));
    });

    xhr.send(form);
  });
}

/** Picu download file di browser. */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Cek server hidup. Server gratis (Render) tidur setelah 15 menit,
 * jadi panggilan pertama bisa butuh sekitar 1 menit.
 */
export type Health = { status: string; auth_required: boolean };

let healthPromise: Promise<Health | null> | null = null;

/** Hasilnya disimpan, jadi beberapa komponen bisa memanggilnya tanpa request berulang. */
export function fetchHealth(timeoutMs = 90_000): Promise<Health | null> {
  if (!healthPromise) {
    healthPromise = (async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(`${API_URL}/api/health`, { signal: controller.signal, cache: "no-store" });
        return res.ok ? ((await res.json()) as Health) : null;
      } catch {
        return null;
      } finally {
        clearTimeout(timer);
      }
    })();
    // Kalau gagal, izinkan dicoba lagi nanti
    healthPromise.then((h) => {
      if (!h) healthPromise = null;
    });
  }
  return healthPromise;
}

export async function checkHealth(timeoutMs = 90_000): Promise<boolean> {
  return (await fetchHealth(timeoutMs)) !== null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}
