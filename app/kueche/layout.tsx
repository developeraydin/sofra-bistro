import type { Metadata, Viewport } from "next";
import "@fontsource/playfair-display/700.css";
import "@fontsource/work-sans/400.css";
import "@fontsource/work-sans/600.css";
import "../globals.css";

export const metadata: Metadata = { title: "Küche – Reservierungen · Sofra", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#1e1612", width: "device-width", initialScale: 1 };

export default function KuecheLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de-CH">
      <body style={{ paddingBottom: 0 }}>{children}</body>
    </html>
  );
}
