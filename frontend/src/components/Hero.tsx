import { totalFeatures } from "@/lib/features";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Latar halus: kisi tipis dengan semburat kuning */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "radial-gradient(60% 50% at 50% 0%, var(--accent-soft) 0%, transparent 70%), linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 56px 56px, 56px 56px",
          maskImage: "linear-gradient(to bottom, black 55%, transparent)",
          WebkitMaskImage: "linear-gradient(to bottom, black 55%, transparent)",
          opacity: 0.8,
        }}
      />

      <div className="mx-auto max-w-4xl px-5 pb-20 pt-20 text-center sm:pt-28">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-strong" />
          {totalFeatures} alat PDF, gratis untuk mahasiswa UI
        </span>

        <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">
          Semua kebutuhan PDF,{" "}
          <span
            style={{
              background:
                "linear-gradient(transparent 62%, var(--accent) 62%, var(--accent) 92%, transparent 92%)",
              WebkitBoxDecorationBreak: "clone",
              boxDecorationBreak: "clone",
            }}
          >
            beres dalam hitungan detik
          </span>
          .
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
          Gabung, pisah, kompres, OCR, sensor, sampai konversi Word ke PDF. Unggah file, pilih alat,
          lalu unduh hasilnya langsung dari browser.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="#alat"
            className="w-full rounded-xl bg-accent px-7 py-3.5 text-[15px] font-semibold text-on-accent shadow-sm transition hover:bg-accent-strong sm:w-auto"
          >
            Pilih Alat PDF
          </a>
          <a
            href="#cara-kerja"
            className="w-full rounded-xl border border-border bg-surface px-7 py-3.5 text-[15px] font-semibold transition hover:bg-surface-2 sm:w-auto"
          >
            Lihat Cara Kerja
          </a>
        </div>

        <dl className="mx-auto mt-14 grid max-w-2xl grid-cols-3 gap-4 border-t border-border pt-8 text-center">
          {[
            ["25 MB", "per file"],
            ["20 file", "per proses"],
            ["AES-256", "enkripsi kunci PDF"],
          ].map(([value, label]) => (
            <div key={label}>
              <dt className="text-xl font-bold sm:text-2xl">{value}</dt>
              <dd className="mt-1 text-xs text-muted sm:text-sm">{label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
