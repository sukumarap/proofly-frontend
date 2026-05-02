"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { useRouter } from "next/navigation";

import type { FtueState } from "@/lib/ftue/types";

const MAP: Array<{ key: keyof FtueState["checklist"]; label: string; step: "project" | "upload" | "share" | "preview" }> = [
  { key: "project", label: "Create project", step: "project" },
  { key: "upload", label: "Upload images", step: "upload" },
  { key: "share", label: "Share gallery", step: "share" },
  { key: "preview", label: "Preview client view", step: "preview" },
];

export function OnboardingChecklist({ state, progress }: { state: FtueState; progress: number }) {
  const router = useRouter();

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 shadow-[0_12px_40px_rgba(15,23,42,0.35)]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Onboarding Progress</h2>
        <span className="text-xs text-white/60">{progress}%</span>
      </div>
      <div className="mb-4 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>
      <ul className="space-y-2">
        {MAP.map((item) => {
          const done = state.checklist[item.key];
          return (
            <li key={item.key}>
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-white/80 transition hover:bg-white/5 hover:text-white"
              >
                {done ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Circle className="h-4 w-4 text-white/30" />}
                <span>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
