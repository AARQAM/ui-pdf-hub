"use client";

import { leaveGuest, loginWithSSO, logout } from "@/lib/auth";
import { useAuth } from "@/lib/useAuth";

export function UserMenu() {
  const { loading, user, guest } = useAuth();

  if (loading) return <span className="h-9 w-24 animate-pulse rounded-lg bg-surface-2" aria-hidden="true" />;

  if (!user && guest) {
    return (
      <div className="flex items-center gap-2">
        <span className="hidden rounded-full border border-border px-3 py-1 text-xs font-medium text-muted sm:inline">Tamu</span>
        <button
          type="button"
          onClick={() => {
            leaveGuest();
            loginWithSSO();
          }}
          className="whitespace-nowrap rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-on-accent transition hover:bg-accent-strong sm:px-4"
        >
          Masuk<span className="hidden min-[380px]:inline"> SSO UI</span>
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <button
        type="button"
        onClick={() => loginWithSSO()}
        className="whitespace-nowrap rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-on-accent transition hover:bg-accent-strong sm:px-4"
      >
        Masuk<span className="hidden min-[380px]:inline"> SSO UI</span>
      </button>
    );
  }

  const firstName = user.name.split(" ")[0];
  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-right leading-tight sm:block">
        <span className="block text-sm font-semibold">{firstName}</span>
        {user.npm && <span className="block text-xs text-muted">{user.npm}</span>}
      </span>
      <span
        title={user.name}
        className="grid h-9 w-9 place-items-center rounded-full bg-accent text-sm font-bold text-on-accent"
      >
        {firstName.charAt(0).toUpperCase()}
      </span>
      <button
        type="button"
        onClick={() => logout()}
        className="rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-surface-2"
      >
        Keluar
      </button>
    </div>
  );
}
