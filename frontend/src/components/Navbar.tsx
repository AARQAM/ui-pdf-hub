import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";

export function Logo() {
  return (
    <a href="/" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-bold tracking-tight">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-on-accent">
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
          <path d="M14 3v5h5" />
        </svg>
      </span>
      <span className="text-[17px]">UI PDF Hub</span>
    </a>
  );
}

const links = [
  { href: "/#alat", label: "Semua Alat" },
  { href: "/#cara-kerja", label: "Cara Kerja" },
  { href: "/#keunggulan", label: "Keunggulan" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/95 md:bg-bg/80 md:backdrop-blur">
      {/* Efek blur hanya di layar besar: di HP, blur saat scroll cukup berat untuk perangkat lemah */}
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-5">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="transition hover:text-fg">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
