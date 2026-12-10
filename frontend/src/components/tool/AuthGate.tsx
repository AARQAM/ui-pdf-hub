"use client";

import { loginWithSSO } from "@/lib/auth";
import { useAuth } from "@/lib/useAuth";

/** Tampilkan isi halaman alat hanya untuk pemilik akun UI yang sudah login (kalau backend mewajibkan). */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { loading, user, required } = useAuth();

  if (loading) {
    return <div className="h-64 animate-pulse rounded-2xl border border-border bg-surface" aria-hidden="true" />;
  }

  if (required && !user) {
    return (
      <div className="rounded-2xl border border-border bg-surface px-6 py-14 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-xl bg-accent text-on-accent">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </span>
        <h2 className="mt-5 text-xl font-bold">Masuk untuk melanjutkan</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          Alat ini bisa dipakai oleh siapa saja yang punya akun SSO UI. Password kamu dimasukkan langsung di halaman resmi SSO UI,
          bukan di website ini.
        </p>
        <button
          type="button"
          onClick={() => loginWithSSO()}
          className="mt-6 rounded-xl bg-accent px-6 py-3 font-semibold text-on-accent transition hover:bg-accent-strong"
        >
          Masuk dengan SSO UI
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
