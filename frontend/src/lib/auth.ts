// Penyimpanan token login SSO UI di browser.
// Token didapat dari backend setelah login berhasil (lihat src/app/auth/callback/page.tsx).

import { API_URL } from "./config";

const TOKEN_KEY = "uipdfhub_token";
const GUEST_KEY = "uipdfhub_guest";
const EVENT = "uipdfhub-auth";

export type User = {
  username: string;
  name: string;
  role: string;
  npm: string | null;
  faculty: string | null;
  study_program: string | null;
};

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.removeItem(GUEST_KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

/** Mode tamu: dipilih user lewat tombol "Lanjutkan sebagai tamu". */
export function isGuest(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(GUEST_KEY) === "1";
  } catch {
    return false;
  }
}

export function continueAsGuest() {
  localStorage.setItem(GUEST_KEY, "1");
  window.dispatchEvent(new Event(EVENT));
}

export function leaveGuest() {
  try {
    localStorage.removeItem(GUEST_KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

/** Dipanggil setiap kali status login berubah (login/logout di tab mana pun). */
export function onAuthChange(callback: () => void): () => void {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/** Arahkan browser ke halaman login SSO UI lewat backend. */
export function loginWithSSO(nextPath?: string) {
  const next = nextPath ?? window.location.pathname;
  window.location.href = `${API_URL}/api/auth/login?next=${encodeURIComponent(next)}`;
}

/** Keluar dari aplikasi. Dengan fromSSO=true, sekalian keluar dari SSO UI. */
export function logout(fromSSO = false) {
  clearToken();
  if (fromSSO) window.location.href = `${API_URL}/api/auth/logout?next=/`;
}

/** Ambil data user dari backend. null kalau belum login atau token sudah habis. */
export async function fetchMe(): Promise<User | null> {
  const token = getToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (res.status === 401) {
      clearToken();
      return null;
    }
    return res.ok ? ((await res.json()) as User) : null;
  } catch {
    return null;
  }
}
