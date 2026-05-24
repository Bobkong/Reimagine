import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Bodoni_Moda, Jost } from "next/font/google";
import { EazoProvider } from "@eazo/sdk/react";
import { cn } from "@/utils/utils";
import { Toaster } from "@/components/ui/sonner";
import { UserSyncEffect } from "@/components/user-profile/user-sync-effect";

const bodoniModa = Bodoni_Moda({ 
  subsets: ["latin"], 
  variable: "--font-bodoni",
  style: ["normal", "italic"],
  weight: ["400", "700"]
});

const jost = Jost({ 
  subsets: ["latin"], 
  variable: "--font-jost"
});

// Public origin used to resolve relative URLs in OG / Twitter Card tags
// and `canonical`. Picks up Vercel's auto-injected hostname; on other
// hosts (or when using a custom domain whose OG should not show the
// `*.vercel.app` URL), point `metadataBase` at the canonical URL
// directly instead of relying on this.
const SITE_URL = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : undefined;

const SITE_TITLE = "Atelier";
const SITE_DESCRIPTION =
  "Upload a photo, choose a master artist, and receive a reimagined masterpiece powered by AI.";

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL) } : {}),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  icons: {
    icon: "https://eazo.ai/favicon.ico",
  },
  // Social preview cards (Open Graph + Twitter). Most platforms (X,
  // Facebook, LinkedIn, Slack, Discord, WeChat, iMessage) read these
  // tags directly. For the preview image, drop a 1200×630 PNG/JPG at
  // `src/app/opengraph-image.png` — Next.js auto-detects file-based
  // metadata and overrides `openGraph.images` below at build time.
  openGraph: {
    type: "website",
    siteName: "Eazo",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f5f0e8",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("h-full antialiased", bodoniModa.variable, jost.variable)}>
      <head>
        {/* iOS Safari: 状态栏用深色文字（黑色），home indicator 跟随系统 */}
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body className="min-h-full flex flex-col">
        <EazoProvider>
          <UserSyncEffect />
          {children}
          <Toaster />
        </EazoProvider>
      </body>
    </html>
  );
}
