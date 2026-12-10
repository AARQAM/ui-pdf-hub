const benefits = [
  {
    title: "Sensor yang benar-benar permanen",
    text: "Teks di bawah kotak sensor dihapus dari file, bukan sekadar ditutup warna hitam.",
  },
  {
    title: "Kunci dengan enkripsi AES-256",
    text: "Lindungi PDF dengan password dan atur izin cetak atau salin.",
  },
  {
    title: "OCR bahasa Indonesia & Inggris",
    text: "Ubah hasil scan menjadi PDF yang teksnya bisa dicari dan disalin.",
  },
  {
    title: "Word, Excel, PowerPoint ke PDF",
    text: "Konversi dokumen kuliah dan tugas tanpa perlu membuka aplikasi Office.",
  },
  {
    title: "Tanpa menyimpan file kamu",
    text: "File hanya diproses untuk menghasilkan hasil unduhan, tidak disimpan oleh layanan.",
  },
  {
    title: "Gratis untuk mahasiswa UI",
    text: "Dibuat khusus untuk kebutuhan tugas kuliah, dari tugas harian sampai skripsi.",
  },
];

export function Benefits() {
  return (
    <section id="keunggulan" className="scroll-mt-20 border-t border-border bg-surface-2/50">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Praktis dan aman dipakai
          </h2>
          <p className="mt-3 text-muted">
            Fitur yang sering dibutuhkan untuk tugas kuliah, skripsi, dan berkas administrasi.
          </p>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2">
          {benefits.map((b) => (
            <li key={b.title} className="rounded-2xl border border-border bg-surface p-5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-on-accent">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m5 12 5 5 9-10" />
                </svg>
              </span>
              <h3 className="mt-4 font-semibold">{b.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{b.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
