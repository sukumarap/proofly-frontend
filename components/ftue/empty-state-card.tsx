import type { ReactNode } from "react";

export function EmptyStateCard({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-10 text-center shadow-[0_12px_40px_rgba(15,23,42,0.3)]">
      <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-amber-300/20" />
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-white/60">{description}</p>
      <div className="mt-6">{action}</div>
    </div>
  );
}
