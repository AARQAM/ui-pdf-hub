"use client";

import { useRef, useState } from "react";

type Props = {
  accept: string;
  acceptLabel: string;
  multiple: boolean;
  onFiles: (files: File[]) => void;
  compact?: boolean;
  label?: string;
};

export function Dropzone({ accept, acceptLabel, multiple, onFiles, compact, label }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handle(list: FileList | null) {
    if (!list || list.length === 0) return;
    const files = Array.from(list);
    onFiles(multiple ? files : files.slice(0, 1));
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handle(e.dataTransfer.files);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition ${
        compact ? "px-4 py-6" : "px-6 py-14"
      } ${dragging ? "border-accent-strong bg-accent-soft" : "border-border bg-surface hover:border-accent-strong hover:bg-surface-2"}`}
    >
      <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent text-on-accent">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 16V4" />
          <path d="m6 10 6-6 6 6" />
          <path d="M4 20h16" />
        </svg>
      </span>
      <p className="mt-4 font-semibold">{label ?? "Pilih file atau seret ke sini"}</p>
      <p className="mt-1 text-sm text-muted">{acceptLabel}{multiple ? " · bisa lebih dari satu" : ""}</p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
