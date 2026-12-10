import { Logo } from "./Navbar";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-10 sm:flex-row sm:items-center">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted">
            Kumpulan alat PDF gratis untuk civitas akademika Universitas Indonesia, tanpa menyimpan file user.
          </p>
        </div>
        <p className="text-sm text-muted">© {new Date().getFullYear()} UI PDF Hub</p>
      </div>
    </footer>
  );
}
