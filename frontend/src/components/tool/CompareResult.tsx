type Change = {
  type: "added" | "removed" | "changed";
  old_lines: string[];
  new_lines: string[];
  old_start: number;
  new_start: number;
};

export type CompareData = {
  file_a: string;
  file_b: string;
  similarity: number;
  identical: boolean;
  stats: { added: number; removed: number; changed: number };
  changes: Change[];
};

const label: Record<Change["type"], string> = {
  added: "Ditambahkan",
  removed: "Dihapus",
  changed: "Diubah",
};

export function CompareResult({ data }: { data: CompareData }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Kemiripan", `${data.similarity}%`],
          ["Ditambahkan", data.stats.added],
          ["Dihapus", data.stats.removed],
          ["Diubah", data.stats.changed],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs text-muted">{k}</p>
            <p className="mt-1 text-xl font-bold">{v}</p>
          </div>
        ))}
      </div>

      {data.identical ? (
        <p className="rounded-xl border border-border bg-surface p-5 text-center font-medium">
          Teks kedua PDF sama persis.
        </p>
      ) : (
        <div className="space-y-3">
          {data.changes.map((c, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-border bg-surface text-sm">
              <div className="flex items-center justify-between border-b border-border px-4 py-2 text-xs text-muted">
                <span className="font-semibold uppercase tracking-wide">{label[c.type]}</span>
                <span>
                  baris {c.old_start} → {c.new_start}
                </span>
              </div>
              {c.old_lines.map((line, j) => (
                <p key={`o${j}`} className="bg-red-50 px-4 py-1 font-mono text-red-900 line-through decoration-red-400/60 dark:bg-red-950/60 dark:text-red-200">
                  − {line}
                </p>
              ))}
              {c.new_lines.map((line, j) => (
                <p key={`n${j}`} className="bg-green-50 px-4 py-1 font-mono text-green-900 dark:bg-green-950/60 dark:text-green-200">
                  + {line}
                </p>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
