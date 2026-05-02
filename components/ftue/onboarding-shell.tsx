"use client";

import type { ReactNode } from "react";

interface OnboardingShellProps {
  children: ReactNode;
  side?: ReactNode;
}

export function OnboardingShell({ children, side }: OnboardingShellProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 md:px-8 lg:grid-cols-[1fr_320px] lg:py-12">
        <main className="space-y-6">{children}</main>
        <aside className="lg:sticky lg:top-8 lg:h-fit">{side}</aside>
      </div>
    </div>
  );
}
