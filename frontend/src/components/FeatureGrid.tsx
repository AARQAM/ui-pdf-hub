import { categories } from "@/lib/features";
import { FeatureIcon } from "./FeatureIcon";

export function FeatureGrid() {
  return (
    <section id="alat" className="scroll-mt-20 border-t border-border bg-surface-2/50">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Semua alat PDF</h2>
          <p className="mt-3 text-muted">
            Pilih alat sesuai kebutuhanmu. Semuanya dikelompokkan supaya mudah ditemukan.
          </p>
        </div>

        <div className="mt-12 space-y-12">
          {categories.map((cat) => (
            <div key={cat.id}>
              <h3 className="mb-4 flex items-center gap-3 text-sm font-semibold uppercase tracking-wider text-muted">
                <span className="h-px w-6 bg-accent-strong" />
                {cat.name}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cat.features.map((f) => (
                  <a
                    key={f.id}
                    href={`/alat/${f.id}`}
                    className="group relative flex gap-4 rounded-2xl border border-border bg-surface p-5 transition hover:-translate-y-0.5 hover:border-accent-strong hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)]"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-fg transition group-hover:bg-accent group-hover:text-on-accent">
                      <FeatureIcon name={f.icon} />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span className="font-semibold">{f.name}</span>
                        {f.extra && (
                          <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted">
                            Tambahan
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted">
                        {f.description}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
