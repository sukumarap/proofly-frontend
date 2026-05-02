"use client";

import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useDashboardInsights } from "@/hooks/use-dashboard-insights";
import { useDashboardTelemetry } from "@/hooks/use-dashboard-telemetry";

export default function DashboardAnalyticsPage() {
  const { insights, isLoading, error } = useDashboardInsights();
  const { track } = useDashboardTelemetry();

  useEffect(() => {
    track("analytics_view");
  }, [track]);

  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-xl bg-muted/40" />;
  }

  if (error || !insights) {
    return (
      <Card className="border-amber-300/30 bg-amber-500/10 text-amber-100">
        <CardContent className="p-5 text-sm">Analytics are temporarily unavailable.</CardContent>
      </Card>
    );
  }

  const latest = insights.trendSeries.at(-1);
  const previous = insights.trendSeries.length > 1 ? insights.trendSeries.at(-2) : null;

  const deltas = latest
    ? {
        created: latest.created - (previous?.created ?? 0),
        shared: latest.shared - (previous?.shared ?? 0),
        opened: latest.opened - (previous?.opened ?? 0),
      }
    : { created: 0, shared: 0, opened: 0 };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Insights</h1>
        <p className="text-sm text-muted-foreground">Track how clients engage with your galleries and your studio's growth.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Typical days for client to open</p><p className="text-2xl font-semibold">{insights.lagStats.medianDaysToOpen}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Slowest client response (days)</p><p className="text-2xl font-semibold">{insights.lagStats.p95DaysToOpen}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Photo selection rate</p><p className="text-2xl font-semibold">{insights.kpis.selectionRate}%</p></CardContent></Card>
      </div>

      <Card>
        <CardContent className="space-y-3 p-5">
          <h2 className="text-lg font-semibold">This Period vs Last</h2>
          {!latest ? (
            <p className="text-sm text-muted-foreground">Not enough data yet. Share more shoots with clients to see trends.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-lg border border-border bg-muted/20 p-3 text-sm">Created: <strong>{latest.created}</strong> ({deltas.created >= 0 ? "+" : ""}{deltas.created})</div>
              <div className="rounded-lg border border-border bg-muted/20 p-3 text-sm">Shared: <strong>{latest.shared}</strong> ({deltas.shared >= 0 ? "+" : ""}{deltas.shared})</div>
              <div className="rounded-lg border border-border bg-muted/20 p-3 text-sm">Opened: <strong>{latest.opened}</strong> ({deltas.opened >= 0 ? "+" : ""}{deltas.opened})</div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-5">
          <h2 className="text-lg font-semibold">How quickly clients opened galleries</h2>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-muted/20 px-3 py-2 text-sm">Not opened yet: {insights.lagStats.buckets.noOpen}</div>
            <div className="rounded-lg border border-border bg-muted/20 px-3 py-2 text-sm">Opened within 2 days: {insights.lagStats.buckets.openedWithin2d}</div>
            <div className="rounded-lg border border-border bg-muted/20 px-3 py-2 text-sm">Opened within a week: {insights.lagStats.buckets.openedWithin7d}</div>
            <div className="rounded-lg border border-border bg-muted/20 px-3 py-2 text-sm">Opened after a week: {insights.lagStats.buckets.openedAfter7d}</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
