"use client";

import { X, ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useFtue } from "@/hooks/use-ftue";
import { dismissOnboarding, nextStepFromState, setStep, showOnboarding } from "@/lib/ftue/store";

const steps = [
  { key: "project", label: "Create project" },
  { key: "upload", label: "Upload images" },
  { key: "share", label: "Share gallery" },
  { key: "preview", label: "Preview client view" },
] as const;

export function FloatingOnboarding() {
  const router = useRouter();
  const { state, progress, patch } = useFtue();

  if (state.activatedAt) return null;

  if (state.onboardingDismissed) {
    return (
      <button
        onClick={() => patch((prev) => showOnboarding(prev))}
        className="fixed bottom-6 right-6 z-40 rounded-full border border-white/20 bg-slate-900/90 px-4 py-2 text-sm text-white shadow-xl backdrop-blur"
      >
        Resume Setup ({progress}%)
      </button>
    );
  }

  const nextStep = nextStepFromState(state);

  return (
    <div className="fixed bottom-6 right-6 z-40 w-[340px] rounded-2xl border border-white/15 bg-slate-900/95 p-4 text-white shadow-[0_18px_60px_rgba(0,0,0,0.45)] backdrop-blur">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">Quick setup</p>
          <p className="text-xs text-white/65">Upload and share your first gallery</p>
        </div>
        <button onClick={() => patch((prev) => dismissOnboarding(prev))} className="rounded p-1 text-white/60 hover:bg-white/10 hover:text-white">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-3 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <ul className="mb-4 space-y-1">
        {steps.map((s) => {
          const done = state.checklist[s.key];
          return (
            <li key={s.key} className="flex items-center gap-2 text-xs text-white/75">
              {done ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <Circle className="h-3.5 w-3.5 text-white/30" />}
              <span>{s.label}</span>
            </li>
          );
        })}
      </ul>

      <div className="flex gap-2">
        <Button
          className="flex-1 active:scale-[0.98]"
          onClick={() => {
            patch((prev) => setStep(prev, nextStep));
            router.push("/dashboard");
          }}
        >
          Continue <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
        <Button variant="secondary" className="active:scale-[0.98]" onClick={() => patch((prev) => dismissOnboarding(prev))}>
          Skip
        </Button>
      </div>
    </div>
  );
}
