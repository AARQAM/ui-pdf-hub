"use client";

import { useEffect, useState } from "react";
import { fetchHealth } from "./api";
import { fetchMe, onAuthChange, type User } from "./auth";

export type AuthState = {
  loading: boolean;
  user: User | null;
  /** true kalau backend mewajibkan login (AUTH_REQUIRED=true) */
  required: boolean;
};

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ loading: true, user: null, required: false });

  useEffect(() => {
    let active = true;
    async function load() {
      const [user, health] = await Promise.all([fetchMe(), fetchHealth()]);
      if (active) setState({ loading: false, user, required: Boolean(health?.auth_required) });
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
