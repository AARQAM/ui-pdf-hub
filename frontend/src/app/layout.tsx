import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const title = "UI PDF Hub — Semua alat PDF dalam satu tempat";
const description =
  "Gabung, pisah, kompres, OCR, sensor, dan konversi PDF dengan mudah. Dibuat untuk civitas akademika UI.";

export const metadata: Metadata = {
  title,
  description,
  applicationName: "UI PDF Hub",
  // Dipakai saat link dibagikan ke WhatsApp, Telegram, LinkedIn, dan sejenisnya
  openGraph: {
    title,
    description,
    siteName: "UI PDF Hub",
    locale: "id_ID",
    type: "website",
  },
};

// Warna bilah alamat browser di HP (kuning khas UI)
export const viewport: Viewport = {
  themeColor: "#ffd100",
};

// Terapkan tema tersimpan sebelum render pertama supaya tidak berkedip
const themeScript = `
try {
  var t = localStorage.getItem("theme");
  if (!t) t = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", t);
} catch (e) {}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={jakarta.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
