import type { FeatureIcon as IconName } from "@/lib/features";

// Ikon garis sederhana (24x24), warna mengikuti currentColor
const paths: Record<IconName, React.ReactNode> = {
  merge: (
    <>
      <path d="M6 3v5a4 4 0 0 0 4 4h4a4 4 0 0 1 4 4v5" />
      <path d="M18 3v5a4 4 0 0 1-4 4" />
      <path d="m15 18 3 3 3-3" />
    </>
  ),
  split: (
    <>
      <path d="M12 3v7" />
      <path d="M12 10 6 16v5" />
      <path d="m12 10 6 6v5" />
      <path d="m3 6 3-3 3 3" />
    </>
  ),
  organize: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="9" rx="1.5" />
      <rect x="3" y="15" width="7" height="6" rx="1.5" />
      <rect x="14" y="15" width="7" height="6" rx="1.5" />
    </>
  ),
  rotate: (
    <>
      <path d="M21 12a9 9 0 1 1-3-6.7" />
      <path d="M21 4v5h-5" />
    </>
  ),
  crop: (
    <>
      <path d="M6 2v14a2 2 0 0 0 2 2h14" />
      <path d="M2 6h14a2 2 0 0 1 2 2v14" />
    </>
  ),
  compress: (
    <>
      <path d="M4 14h6v6" />
      <path d="M20 10h-6V4" />
      <path d="m14 10 7-7" />
      <path d="m3 21 7-7" />
    </>
  ),
  ocr: (
    <>
      <path d="M4 8V6a2 2 0 0 1 2-2h2" />
      <path d="M16 4h2a2 2 0 0 1 2 2v2" />
      <path d="M20 16v2a2 2 0 0 1-2 2h-2" />
      <path d="M8 20H6a2 2 0 0 1-2-2v-2" />
      <path d="M8 9h8M8 12h8M8 15h5" />
    </>
  ),
  pdfa: (
    <>
      <rect x="3" y="4" width="18" height="4" rx="1" />
      <path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" />
      <path d="M10 12h4" />
    </>
  ),
  repair: (
    <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4Z" />
  ),
  "image-to-pdf": (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="m21 16-5-5-8 9" />
    </>
  ),
  "pdf-to-jpg": (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5" />
      <path d="m8 17 2.5-3 2 2 1.5-1.5 2 2.5" />
    </>
  ),
  "office-to-pdf": (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h6" />
    </>
  ),
  "page-numbers": (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M10 17h4" />
      <path d="M8 8h8M8 11h5" />
    </>
  ),
  watermark: (
    <>
      <path d="M12 3s6 6.3 6 10.5a6 6 0 0 1-12 0C6 9.3 12 3 12 3Z" />
    </>
  ),
  redact: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <rect x="7" y="10" width="10" height="4" rx="0.5" fill="currentColor" stroke="none" />
    </>
  ),
  sign: (
    <>
      <path d="M3 21c3 0 4-3 5-6s2-6 4-6 1 4 3 4 3-3 6-3" />
      <path d="M3 21h18" />
    </>
  ),
  protect: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  unlock: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 7.5-2" />
    </>
  ),
  compare: (
    <>
      <rect x="3" y="4" width="8" height="16" rx="1.5" />
      <rect x="13" y="4" width="8" height="16" rx="1.5" />
      <path d="M6 9h2M16 9h2M6 13h2M16 15h2" />
    </>
  ),
};

export function FeatureIcon({ name, className = "h-6 w-6" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
