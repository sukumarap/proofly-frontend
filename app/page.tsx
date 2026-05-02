import type { Metadata } from "next";

import { LandingPage } from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "Proofly — Stop chasing photo selections on WhatsApp",
  description:
    "Proofly helps photographers upload preview JPGs, collect client selections and comments, and automatically turn selected filenames into a ready-to-edit folder.",
  keywords: [
    "photo proofing software",
    "photographer client gallery",
    "client photo selection",
    "wedding gallery proofing",
    "ready folder workflow",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Proofly — Stop chasing photo selections on WhatsApp",
    description:
      "From client selection to ready-to-edit folder — automatically. Built for photographers who want a faster, cleaner workflow.",
    url: "/",
    siteName: "Proofly",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Proofly — Stop chasing photo selections on WhatsApp",
    description:
      "Premium photo proofing and selection workflow for photographers.",
  },
};

export default function HomePage() {
  return <LandingPage />;
}
