import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Caveat, Chakra_Petch, Inter, JetBrains_Mono, Kalam } from "next/font/google";
import "./globals.css";
import { CREATORS } from "@/data/creators";
import { BootScreen } from "@/components/fx/BootScreen";
import { Providers } from "@/components/providers/Providers";
import { LiveTicker } from "@/components/layout/LiveTicker";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ScrollRocket } from "@/components/fx/ScrollRocket";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap", axes: ["opsz"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });
// Squared-off "HUD" face for buttons, as on v1.
const chakra = Chakra_Petch({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-chakra", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", display: "swap" });
// Only for the Devanagari in "#GAMEशुरु", so it's handwritten too. Not preloaded.
const kalam = Kalam({ subsets: ["devanagari"], weight: ["700"], variable: "--font-kalam", display: "swap", preload: false });

// Absolute base for social-card URLs: SITE_URL if set, else Vercel's production domain, else this deployment's URL, else local dev.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const SITE_URL = process.env.SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "S8UL · Creators, Esports & Merch", template: "%s · S8UL" },
  description:
    "Watch S8UL creators live, follow iQOO SouL and every S8UL esports division, relive the Hall of Fame and shop the official jersey. An unofficial concept redesign.",
  // This is a concept, not the official site: keep it out of search results.
  robots: { index: false, follow: false },
  openGraph: {
    title: "S8UL · Creators, Esports & Merch",
    description: "Live creators, esports, Hall of Fame and the official jersey in one place. Unofficial concept.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f2efe6",
};

// Runs before paint: light is the default (rendered on <html>); switch to dark if that was the saved choice (see ThemeToggle), and show the boot screen only once per browser session.
const BOOT_SCRIPT = `try{var d=document.documentElement;if(localStorage.getItem('s8ul:theme')==='dark'){d.removeAttribute('data-theme')}if(sessionStorage.getItem('s8ul:booted')){d.setAttribute('data-booted','')}else{sessionStorage.setItem('s8ul:booted','1')}if(sessionStorage.getItem('s8ul:godmode')==='1'){d.setAttribute('data-godmode','')}}catch(e){}`;

const NAMES = Object.fromEntries(CREATORS.map((c) => [c.channelId, c.name]));

const HEADLINES = [
  "iQOO SouL · BGIS 2026 champions",
  "iQOO SouL · BMSD 2026 champions",
  "PMGC 2026 Grand Finals · iQOO SouL qualified",
  "Pokémon UNITE · India champions, off to Worlds 2026",
  "Esports Awards · Content Group of the Year ×4",
  "New drop · iQOO SouL 2026 Jersey on s8ul.club",
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${bricolage.variable} ${inter.variable} ${jetbrains.variable} ${chakra.variable} ${caveat.variable} ${kalam.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      {/* suppressHydrationWarning: browser extensions (e.g. ColorZilla) add attributes to <body> before React loads. */}
      <body className="min-h-dvh overflow-x-clip" suppressHydrationWarning>
        <div className="backdrop" aria-hidden />
        {/* Shared SVG filter: gives CSS shapes a hand-drawn wobble (used by the .rough class). */}
        <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
          <filter id="rough" x="-5%" y="-20%" width="110%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="8" />
            <feDisplacementMap in="SourceGraphic" scale="2.6" />
          </filter>
        </svg>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-lg focus:bg-volt focus:px-4 focus:py-2 focus:text-night"
        >
          Skip to content
        </a>
        <BootScreen />
        <Providers names={NAMES}>
          <header className="sticky top-0 z-50">
            <LiveTicker names={NAMES} headlines={HEADLINES} />
            <Navbar />
          </header>
          <main id="main">{children}</main>
          <Footer />
          <ScrollRocket />
        </Providers>
      </body>
    </html>
  );
}
