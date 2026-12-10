"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loginWithSSO, setToken } from "@/lib/auth";

// Backend mengarahkan ke sini setelah login SSO UI:
//   /auth/callback#token=...&next=/alat/merge   (berhasil)
//   /auth/callback#error=pesan                  (gagal)
export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    // Hapus token dari address bar supaya tidak ikut ter-copy atau tersimpan di riwayat
    window.history.replaceState(null, "", window.location.pathname);

    const token = params.get("token");
    if (token) {
      setToken(token);
      const next = params.get("next") ?? "/";
      router.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/");
    } else {
      setError(params.get("error") ?? "Login gagal. Silakan coba lagi.");
    }
  }, [router]);

  return (
    <main className="grid min-h-screen place-items-center px-5">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
        {error ? (
          <>
            <h1 className="text-xl font-bold">Login tidak berhasil</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">{error}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => loginWithSSO("/")}
                className="rounded-xl bg-accent px-5 py-3 font-semibold text-on-accent transition hover:bg-accent-strong"
              >
                Coba lagi
              </button>
              <Link href="/" className="rounded-xl border border-border px-5 py-3 font-semibold transition hover:bg-surface-2">
                Ke beranda
              </Link>
            </div>
          </>
        ) : (
          <>
            <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent" />
            <p className="mt-4 font-medium">Menyelesaikan login...</p>
          </>
        )}
      </div>
    </main>
  );
}
