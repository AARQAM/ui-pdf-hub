"use client";

import { useEffect, useState } from "react";
import { checkHealth } from "@/lib/api";

type Status = "checking" | "waking" | "ok" | "down";

/**
 * Membangunkan backend saat halaman alat dibuka.
 * Server gratis tidur setelah 15 menit tanpa pemakaian dan butuh sekitar 1 menit untuk menyala.
 */
export function ServerStatus() {
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    let active = true;
    const slow = setTimeout(() => active && setStatus((s) => (s === "checking" ? "waking" : s)), 2500);
    checkHealth().then((ok) => active && setStatus(ok ? "ok" : "down"));
    return () => {
      active = false;
      clearTimeout(slow);
    };
  }, []);

  if (status === "checking" || status === "ok") return null;

  return (
    <div
      className={`mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
        status === "waking" ? "border-accent-strong bg-accent-soft" : "border-red-300 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
      }`}
    >
      {status === "waking" ? (
        <>
          <span className="mt-1 h-2 w-2 shrink-0 animate-pulse rounded-full bg-accent-strong" />
          <span>Server sedang dinyalakan. Ini bisa memakan waktu sampai 1 menit, kamu tetap bisa memilih file sambil menunggu.</span>
        </>
      ) : (
        <span>Server belum bisa dihubungi. Coba muat ulang halaman ini sebentar lagi.</span>
      )}
    </div>
  );
}
