import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Frenchy 🦊 Français A1 — kalemat w mohadatat",
  description:
    "T3allem lfrançais A1 b tari9a fun: categories m9adin, vocabulaire kamel, mohadatat tafa3oliya, jeux w XP. L lmagharba, b Darija w English.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
