"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useDashboardInsights } from "@/hooks/use-dashboard-insights";
import { useDashboardTelemetry } from "@/hooks/use-dashboard-telemetry";
import { useUser } from "@/hooks/use-user";
import type { NextAction } from "@/lib/dashboard-insights";

const ACTION_ROUTE: Record<NextAction, string> = {
  upload_photos: "/dashboard/uploads",
  share_gallery: "/dashboard/invites",
  follow_up_client: "/dashboard/clients",
  monitor_review: "/dashboard/projects",
};

function StatCard({ label, value, hint }: { label: string; value: string | number; hint: string }) {
  return (
    <Card className="border-border/70 bg-card/80 text-foreground shadow-soft backdrop-blur">
      <CardContent className="space-y-1 p-5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
        <p className="text-3xl font-bold tracking-tight">{value}</p>
        <p className="text-xs text-muted-foreground/70">{hint}</p>
      </CardContent>
    </Card>
  );
}

function getActivationCta(insights: NonNullable<ReturnType<typeof useDashboardInsights>["insights"]>) {
  if (insights.totals.projects === 0) {
    return { href: "/dashboard/projects", label: "Create your first shoot", hint: "Start setup in under 60 seconds." };
  }
  if (insights.totals.uploadedProjects === 0) {
    return { href: "/dashboard/uploads", label: "Upload photos", hint: "Kick off proofing with your first upload batch." };
  }
  if (insights.totals.sharedProjects === 0) {
    return { href: "/dashboard/invites", label: "Share first gallery link", hint: "Invite your client to start review." };
  }
  return { href: "/dashboard/deliveries", label: "Prepare deliveries", hint: "See shoots that are ready for handoff." };
}

export default function DashboardPage() {
  const { insights, isLoading, error } = useDashboardInsights();
  const { track } = useDashboardTelemetry();
  const { user } = useUser();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-muted" />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !insights) {
    return (
      <Card className="border-amber-200 bg-amber-50 text-amber-900">
        <CardContent className="p-6 text-sm font-medium">We could not load dashboard insights. Please refresh the page.</CardContent>
      </Card>
    );
  }

  const activationCta = getActivationCta(insights);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-primary/10 via-card to-card p-8 shadow-soft">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Studio overview</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Welcome back, {user?.full_name?.split(" ")[0] || "there"}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Track what needs attention and move each shoot from upload to client review without friction.</p>
        <div className="mt-5">
          <Button asChild className="rounded-xl h-11 px-5 font-semibold">
            <Link href={activationCta.href}>{activationCta.label}</Link>
          </Button>
          <p className="mt-2 text-xs text-muted-foreground">{activationCta.hint}</p>
        </div>
      </div>

      {insights.warnings.map((warning) => (
        <Card key={warning} className="border-amber-200 bg-amber-50 text-amber-900 shadow-sm">
          <CardContent className="p-4 text-sm font-medium flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            {warning}
          </CardContent>
        </Card>
      ))}

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Shoots" value={insights.totals.projects} hint="Total galleries created" />
        <StatCard label="Photos Uploaded" value={`${insights.kpis.uploadRate}%`} hint="Shoots with photos" />
        <StatCard label="Galleries Shared" value={`${insights.kpis.shareRate}%`} hint="Galleries sent to clients" />
        <StatCard label="Gallery Open Rate" value={`${insights.kpis.openRate}%`} hint="Avg. gallery open rate" />
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <div className="space-y-6">
          <h2 className="px-1 text-xl font-bold tracking-tight">Action Required</h2>
          {insights.priorityQueue.length === 0 ? (
            <Card className="border-dashed bg-transparent">
              <CardContent className="p-10 text-center">
                <p className="text-sm text-muted-foreground">Everything is on track. No pending actions.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {insights.priorityQueue.slice(0, 4).map((item) => (
                <div key={item.projectId} className="group relative rounded-2xl border border-border/70 bg-card/80 p-5 transition-all hover:shadow-soft hover:border-primary/30">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-foreground">{item.projectName}</p>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          item.severity === "high" ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-200" : "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200"
                        }`}>
                          {item.severity}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{item.clientName} · {item.reason}</p>
                    </div>
                    <Button asChild size="sm" className="rounded-xl shadow-sm">
                      <Link
                        href={ACTION_ROUTE[item.nextAction]}
                        onClick={() =>
                          track("priority_action_click", {
                            project_id: item.projectId,
                            next_action: item.nextAction,
                            severity: item.severity,
                          })
                        }
                      >
                        Resolve
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <h2 className="px-1 text-xl font-bold tracking-tight">Upcoming Shoots</h2>
          {insights.upcomingEvents.length === 0 ? (
            <Card className="border-dashed bg-transparent">
              <CardContent className="p-10 text-center">
                <p className="text-sm text-muted-foreground">No events scheduled for the next 30 days.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {insights.upcomingEvents.map((event) => (
                <div key={event.projectId} className="rounded-2xl border border-border/70 bg-card/80 p-5 transition-all hover:shadow-soft">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-foreground">{event.projectName}</p>
                    <span className="rounded-lg bg-primary/10 px-3 py-1 text-sm font-medium text-primary">in {event.daysUntil} days</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {event.clientName} · {event.eventName || "General"} · {new Date(event.eventAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric' })}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Button asChild size="sm" variant="secondary" className="rounded-xl">
                      <Link
                        href={`/dashboard/projects/${event.projectId}`}
                        onClick={() => track("upcoming_event_click", { project_id: event.projectId })}
                      >
                        Open shoot
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-8 xl:grid-cols-3">
        <div className="xl:col-span-2 space-y-6">
          <h2 className="px-1 text-xl font-bold tracking-tight">Gallery Pipeline</h2>
          <Card className="overflow-hidden border-border/70 bg-card/80 shadow-soft">
            <CardContent className="p-8">
              <div className="space-y-6">
                {insights.funnel.map((step) => (
                  <div key={step.label} className="space-y-2">
                    <div className="flex items-center justify-between text-sm font-medium">
                      <span className="text-foreground">{step.label}</span>
                      <span className="text-muted-foreground">{step.value} <span className="text-xs opacity-50 ml-1">({step.conversionPct}%)</span></span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary transition-all duration-1000" style={{ width: `${step.conversionPct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              {insights.totals.projects > 0 && insights.totals.uploadedProjects === 0 && (
                <div className="mt-8 rounded-xl bg-primary/5 border border-primary/10 p-4 text-sm text-primary flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  Upload your first batch of photos to unlock share and open signals.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <h2 className="px-1 text-xl font-bold tracking-tight">Needs Attention</h2>
          <div className="space-y-3">
            {insights.staleProjects.length === 0 ? (
              <p className="text-sm text-muted-foreground px-1">All shoots are moving smoothly.</p>
            ) : (
              insights.staleProjects.slice(0, 5).map((item) => (
                <div key={item.projectId} className="flex items-center justify-between rounded-xl border border-border/70 bg-card/80 px-4 py-3 shadow-sm">
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{item.projectName}</p>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground/60">{item.stage.replaceAll("_", " ")}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded-md">No activity {item.stageAgeDays}d</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
