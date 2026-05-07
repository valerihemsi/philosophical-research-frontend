import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Epistemik Araştırma Platformu",
  description: "3 agentlı felsefi araştırma — Araştırmacı · Tarafsız Gözlemci · Entegral Sentezci",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-screen" style={{ background: "var(--bg)" }}>
        <header
          className="border-b px-6 py-4 flex items-center gap-3"
          style={{ borderColor: "var(--border)" }}
        >
          <div
            className="w-2 h-2 rounded-full"
            style={{ background: "var(--accent)" }}
          />
          <span
            className="text-sm font-medium tracking-widest uppercase"
            style={{ color: "var(--muted)" }}
          >
            Epistemik Araştırma Platformu
          </span>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
