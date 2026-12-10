import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

// Ditampilkan Next.js untuk alamat yang tidak ada, misalnya /alat/tidak-ada atau /sembarang
export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 py-20 text-center">
        <p className="text-7xl font-extrabold tracking-tight">
          4<span className="rounded-lg bg-accent px-2 text-on-accent">0</span>4
        </p>
        <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">Halaman tidak ditemukan</h1>
        <p className="mt-3 text-muted">
          Alamat yang kamu buka tidak ada atau sudah dipindahkan. Kembali ke beranda atau pilih alat PDF yang kamu butuhkan.
        </p>
        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/"
            className="w-full rounded-xl bg-accent px-6 py-3 text-[15px] font-semibold text-on-accent transition hover:bg-accent-strong sm:w-auto"
          >
            Kembali ke beranda
          </Link>
          <Link
            href="/#alat"
            className="w-full rounded-xl border border-border bg-surface px-6 py-3 text-[15px] font-semibold transition hover:bg-surface-2 sm:w-auto"
          >
            Lihat semua alat
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
