import "./globals.css";
import type { Metadata } from "next";
import { ReactNode } from "react";
import Script from "next/script";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ClerkProvider } from "@clerk/nextjs";

export const metadata: Metadata = {
  metadataBase: new URL("https://proofly.in"),
  title: {
    default: "Proofly",
    template: "%s | Proofly",
  },
  description:
    "Stop using WhatsApp for photo selection. Proofly helps photographers share galleries, collect selections, and export results fast.",
  keywords: [
    "photo selection software",
    "photographer client gallery",
    "wedding photo proofing",
    "mobile photo selection",
    "proofing tool for photographers",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Proofly - Stop using WhatsApp for photo selection",
    description:
      "Share private galleries, collect client selections on mobile, and export selected originals in minutes.",
    url: "/",
    siteName: "Proofly",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Proofly - Stop using WhatsApp for photo selection",
    description:
      "A premium photo selection workflow for photographers and clients.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ClerkProvider>
          <Script
            id="proofly-theme-init"
            strategy="beforeInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                (function() {
                  try {
                    var pref = localStorage.getItem('proofly_theme_preference') || 'system';
                    var isDark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
                    document.documentElement.classList.toggle('dark', isDark);
                  } catch (_) {}
                })();
              `,
            }}
          />
          <ThemeProvider>
            {children}
            <Toaster richColors position="top-right" />
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
