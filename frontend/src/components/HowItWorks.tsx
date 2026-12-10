const steps = [
  {
    title: "Unggah file",
    text: "Pilih file dari perangkatmu atau seret ke halaman. Mendukung PDF, gambar, dan dokumen Office.",
  },
  {
    title: "Atur & proses",
    text: "Pilih opsi yang kamu mau, misalnya urutan halaman atau tingkat kompresi, lalu jalankan.",
  },
  {
    title: "Unduh hasilnya",
    text: "File hasil langsung siap diunduh dalam bentuk PDF, JPG, atau ZIP.",
  },
];

export function HowItWorks() {
  return (
    <section id="cara-kerja" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Cara kerjanya mudah</h2>
          <p className="mt-3 text-muted">Tiga langkah, sama untuk semua alat.</p>
        </div>

        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="relative rounded-2xl border border-border bg-surface p-6">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-base font-bold text-on-accent">
                {i + 1}
              </span>
              <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
