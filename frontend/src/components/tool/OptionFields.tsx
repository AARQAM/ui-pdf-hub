"use client";

import type { Field } from "@/lib/tools";

export type Values = Record<string, string | boolean | number | File | null>;

const inputClass =
  "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none transition focus:border-accent-strong";

export function isVisible(field: Field, values: Values): boolean {
  if (!field.showIf) return true;
  return field.showIf.equals.includes(String(values[field.showIf.field]));
}

export function initialValues(fields: Field[]): Values {
  const values: Values = {};
  for (const f of fields) {
    if (f.type === "select" || f.type === "number" || f.type === "percent" || f.type === "checkbox" || f.type === "color") {
      values[f.name] = f.default;
    } else if (f.type === "text") {
      values[f.name] = f.default ?? "";
    } else if (f.type === "file") {
      values[f.name] = null;
    } else {
      values[f.name] = "";
    }
  }
  return values;
}

type Props = {
  fields: Field[];
  values: Values;
  onChange: (name: string, value: Values[string]) => void;
};

export function OptionFields({ fields, values, onChange }: Props) {
  return (
    <div className="space-y-5">
      {fields.filter((f) => isVisible(f, values)).map((f) => (
        <div key={f.name}>
          {f.type === "checkbox" ? (
            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
              <input
                type="checkbox"
                checked={Boolean(values[f.name])}
                onChange={(e) => onChange(f.name, e.target.checked)}
                className="h-4 w-4 accent-[var(--accent-strong)]"
              />
              {f.label}
            </label>
          ) : (
            <>
              <label htmlFor={f.name} className="mb-1.5 flex items-center justify-between text-sm font-medium">
                <span>{f.label}</span>
                {f.type === "percent" && <span className="text-muted">{String(values[f.name])}%</span>}
              </label>
              <FieldInput field={f} value={values[f.name]} onChange={(v) => onChange(f.name, v)} />
            </>
          )}
          {f.help && <p className="mt-1.5 text-xs leading-relaxed text-muted">{f.help}</p>}
        </div>
      ))}
    </div>
  );
}

function FieldInput({ field, value, onChange }: { field: Field; value: Values[string]; onChange: (v: Values[string]) => void }) {
  switch (field.type) {
    case "select":
      return (
        <select id={field.name} value={String(value)} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    case "text":
    case "password":
      return (
        <input
          id={field.name}
          type={field.type}
          value={String(value ?? "")}
          placeholder={field.type === "text" ? field.placeholder : undefined}
          autoComplete={field.type === "password" ? "new-password" : "off"}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      );
    case "textarea":
      return (
        <textarea
          id={field.name}
          rows={4}
          value={String(value ?? "")}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      );
    case "number":
      return (
        <input
          id={field.name}
          type="number"
          min={field.min}
          max={field.max}
          step={field.step ?? 1}
          value={String(value)}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
          className={inputClass}
        />
      );
    case "percent":
      return (
        <input
          id={field.name}
          type="range"
          min={field.min ?? 0}
          max={field.max ?? 100}
          value={Number(value)}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full accent-[var(--accent-strong)]"
        />
      );
    case "color":
      return (
        <input
          id={field.name}
          type="color"
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-16 cursor-pointer rounded-lg border border-border bg-surface"
        />
      );
    case "file":
      return (
        <input
          id={field.name}
          type="file"
          accept={field.accept}
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
          className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-accent-soft file:px-3 file:py-2 file:font-semibold file:text-fg hover:file:bg-accent"
        />
      );
    default:
      return null;
  }
}
