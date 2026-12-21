import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Frenchy — Français A1–B2",
  description:
    "تعلم الفرنسية A1–B2: كلمات، محادثات، قصص ساهلة وقاموسي — بالدارجة بالحروف العربية، English و français facile.",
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
    description: "Vocabulaire, conversations, histoires et français facile — en darija (lettres arabes), anglais et français simple.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F2F2F4" },
    { media: "(prefers-color-scheme: dark)", color: "#0E0E10" },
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
