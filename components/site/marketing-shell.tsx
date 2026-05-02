import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Features", href: "/features" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "Demo", href: "/demo" },
  { label: "Security", href: "/security" },
];

export function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050816] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-8rem] top-[-6rem] h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute right-[-4rem] top-28 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.18),transparent_35%)]" />
      </div>

      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/55 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-6">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo.png" alt="Proofly logo" width={36} height={36} className="rounded-xl" />
            <div>
              <p className="text-sm font-semibold tracking-tight">Proofly</p>
              <p className="text-[11px] text-white/45">Selection to ready folder</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-white/65 lg:flex">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-white">
                {link.label}
              </Link>
            ))}
            <Link href="/login" className="transition-colors hover:text-white">
              Login
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden md:inline-flex">
              <Button variant="ghost" className="h-10 rounded-full px-4 text-white hover:bg-white/10 hover:text-white">
                Login
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="h-10 rounded-full bg-gradient-to-r from-indigo-500 via-primary to-cyan-400 px-5 text-white shadow-lg shadow-primary/20 hover:brightness-110">
                Start free
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-7xl px-5 py-12 md:px-6 md:py-16">{children}</main>

      <footer className="border-t border-white/10 bg-slate-950/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 md:flex-row md:items-center md:justify-between md:px-6">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="Proofly logo" width={32} height={32} className="rounded-lg" />
            <div>
              <p className="text-sm font-semibold">Proofly</p>
              <p className="text-xs text-white/45">Built for photographers who want less chaos.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-white/60">
            <Link href="/features" className="hover:text-white">
              Features
            </Link>
            <Link href="/how-it-works" className="hover:text-white">
              How it works
            </Link>
            <Link href="/pricing" className="hover:text-white">
              Pricing
            </Link>
            <Link href="/security" className="hover:text-white">
              Security
            </Link>
            <Link href="/contact" className="hover:text-white">
              Contact
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/refunds" className="hover:text-white">
              Refunds
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
