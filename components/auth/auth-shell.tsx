"use client";

import Image from "next/image";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { ReactNode } from "react";

type AuthShellProps = {
  children: ReactNode;
};

const featureBullets = [
  "Private client galleries",
  "Auto-saved selections",
  "Fast helper uploads",
  "Export selected originals",
];

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050816] text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-8rem] top-[-6rem] h-64 w-64 rounded-full bg-primary/18 blur-3xl" />
        <div className="absolute right-[-6rem] top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute inset-x-0 bottom-[-4rem] h-40 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />
      </div>
      <div className="relative mx-auto grid min-h-screen w-full max-w-7xl lg:grid-cols-2">
        <aside className="hidden border-r border-white/10 bg-white/[0.04] px-10 py-10 backdrop-blur-2xl lg:flex lg:flex-col">
          <Link href="/" className="inline-flex items-center gap-3">
            <Image src="/logo.png" alt="Proofly logo" width={42} height={42} className="rounded-lg" />
            <span className="text-2xl font-semibold tracking-tight">Proofly</span>
          </Link>
          <div className="my-auto max-w-md space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/60 shadow-sm">
              Built for event photographers
            </div>
            <p className="text-4xl font-semibold leading-tight tracking-tight">Photo selection, finally simplified.</p>
            <p className="text-base leading-relaxed text-white/60">
              Upload previews, share private galleries, and get client selections without messy WhatsApp messages.
            </p>
            <div className="grid gap-3">
              {featureBullets.map((item) => (
                <div key={item} className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 shadow-[0_18px_60px_rgba(15,23,42,0.22)]">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <span className="text-sm">{item}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 shadow-sm">
                <p className="text-lg font-semibold">3k+</p>
                <p className="text-[11px] text-white/50">photos / event</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 shadow-sm">
                <p className="text-lg font-semibold">&lt;10m</p>
                <p className="text-[11px] text-white/50">to share</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 shadow-sm">
                <p className="text-lg font-semibold">0</p>
                <p className="text-[11px] text-white/50">client logins</p>
              </div>
            </div>
          </div>
        </aside>
        <section className="flex items-center justify-center px-5 py-8 sm:px-8">
          <div className="w-full">
            <Link href="/" className="mx-auto mb-6 inline-flex items-center gap-2 lg:hidden">
              <Image src="/logo.png" alt="Proofly logo" width={34} height={34} className="rounded-md" />
              <span className="text-xl font-semibold tracking-tight">Proofly</span>
            </Link>
            {children}
          </div>
        </section>
      </div>
    </div>
  );
}
