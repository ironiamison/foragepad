import type { Metadata } from "next";
import { Geist, Geist_Mono, Syne } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";
import "./polish.css";
import "./nav-hero.css";
import "./cards.css";
import "./motion.css";
import "./atmosphere.css";
import "./quality.css";
import "./explore-home.css";
import "./token-page.css";
import "./launch.css";
import "./bridge.css";
import "./charity.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const syne = Syne({ variable: "--font-display", subsets: ["latin"], weight: ["600", "700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://hood.tech"),
  title: "The Furnace — Launchpad on Robinhood Chain",
  description: "Free token launches. Bonding curves. Protocol fee to treasury + $FURNACE burn.",
  icons: {
    icon: [{ url: "/assets/furnace-logo-sm.png", type: "image/png" }],
    apple: "/assets/furnace-logo.png",
  },
  openGraph: {
    title: "The Furnace",
    description: "Launch on Robinhood Chain. Free bonding curves. Protocol fee to treasury + $FURNACE burn.",
    images: ["/assets/furnace-logo-lg.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@Foragepad",
    creator: "@Foragepad",
    title: "The Furnace",
    description: "Launch on Robinhood Chain. Free bonding curves. Protocol fee to treasury + $FURNACE burn.",
    images: ["/assets/furnace-logo-lg.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} ${syne.variable}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
