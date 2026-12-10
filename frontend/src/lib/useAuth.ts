"use client";

import { useEffect, useState } from "react";
import { fetchHealth } from "./api";
import { fetchMe, isGuest, onAuthChange, type User } from "./auth";

export type AuthState = {
  loading: boolean;
  user: User | null;
  /** true kalau backend mewajibkan login (AUTH_REQUIRED=true) */
  required: boolean;
  /** true kalau user memilih "Lanjutkan sebagai tamu" dan backend mengizinkannya */
  guest: boolean;
};

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ loading: true, user: null, required: false, guest: false });

  useEffect(() => {
    let active = true;
    async function load() {
      const [user, health] = await Promise.all([fetchMe(), fetchHealth()]);
      const required = Boolean(health?.auth_required);
      // Mode tamu otomatis tidak berlaku lagi kalau backend mewajibkan login
      if (active) setState({ loading: false, user, required, guest: !user && !required && isGuest() });
    }
    load();
    const unsubscribe = onAuthChange(load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return state;
}
