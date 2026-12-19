import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "نهضر بالفرنسية · Frenchy",
  description:
    "28 jours pour répondre en français du quotidien, sans texte. Pour les Marocains qui comprennent quand ils écoutent, mais bloquent quand c’est leur tour de parler.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
