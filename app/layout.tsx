import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Frenchy 🦊 Français A1–B2 — kalemat w mohadatat",
  description:
    "T3allem lfrançais A1 b tari9a fun: categories m9adin, vocabulaire kamel, mohadatat tafa3oliya, jeux w XP. L lmagharba, b Darija w English.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  appleWebApp: { capable: true, title: "Frenchy", statusBarStyle: "default" },
  openGraph: {
    title: "Frenchy 🦊 Français A1–B2",
    description:
      "Apprends le français A1 avec des mots, des conversations, des histoires et le français facile — expliqué en Darija, en anglais ou en français simple.",
    type: "website",
    locale: "fr_FR",
    siteName: "Frenchy",
  },
  twitter: {
    card: "summary",
    title: "Frenchy 🦊 Français A1–B2",
    description: "Vocabulaire, conversations, histoires et français facile. B Darija, English w français simple.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFF6E5" },
    { media: "(prefers-color-scheme: dark)", color: "#10161D" },
  ],
};

// Runs before first paint: saved choice wins, otherwise follow the system.
const themeInit = `(function(){try{var t=localStorage.getItem("frenchy-theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark");}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        {children}
      </body>
    </html>
  );
}
