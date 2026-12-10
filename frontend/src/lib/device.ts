// Deteksi kemampuan perangkat, supaya preview tetap ringan di HP dengan RAM kecil.

type NavigatorExtra = Navigator & {
  deviceMemory?: number; // GB, hanya tersedia di browser Chromium (Chrome, Edge, Samsung Internet)
  connection?: { saveData?: boolean };
};

/** true untuk perangkat RAM <= 4 GB, CPU <= 2 core, atau mode hemat data aktif. */
export function isLowEndDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as NavigatorExtra;
  if (nav.connection?.saveData) return true;
  if (nav.deviceMemory !== undefined && nav.deviceMemory <= 4) return true;
  if (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2) return true;
  return false;
}

/** Kepadatan piksel untuk kanvas: layar retina dibatasi 2x, perangkat lemah cukup 1x. */
export function canvasPixelRatio(): number {
  if (typeof window === "undefined") return 1;
  return isLowEndDevice() ? 1 : Math.min(window.devicePixelRatio || 1, 2);
}

/** Jumlah halaman maksimal yang digambar di preview hasil. */
export function maxPreviewPages(): number {
  return isLowEndDevice() ? 4 : 8;
}
