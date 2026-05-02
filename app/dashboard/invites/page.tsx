"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useDashboardInsights } from "@/hooks/use-dashboard-insights";

function daysSince(timestamp: string): number {
  const now = Date.now();
  const then = new Date(timestamp).getTime();
  if (Number.isNaN(then)) return 0;
  return Math.max(0, Math.floor((now - then) / (1000 * 60 * 60 * 24)));
}

export default function DashboardInvitesPage() {
  const { insights, isLoading, error } = useDashboardInsights();

  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-xl bg-muted/40" />;
  }

  if (error || !insights) {
    return (
      <Card className="border-amber-300/30 bg-amber-500/10 text-amber-100">
        <CardContent className="p-5 text-sm">Invite diagnostics unavailable.</CardContent>
      </Card>
    );
  }

  const inviteRows = insights.rows.flatMap((row) =>
    row.invites.map((invite) => ({
      projectName: row.project.name,
      clientName: row.project.client_name,
      invite,
      ageDays: daysSince(invite.created_at),
    })),
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Share Links</h1>
        <p className="text-sm text-muted-foreground">See which gallery links your clients have opened and which are still waiting.</p>
      </div>

      <Card>
        <CardContent className="space-y-3 p-5">
          {inviteRows.length === 0 ? (
            <p className="text-sm text-muted-foreground">No gallery links created yet. Open a shoot to create and share a link.</p>
          ) : (
            inviteRows.slice(0, 30).map(({ invite, projectName, clientName, ageDays }) => (
              <div key={invite.id} className="rounded-lg border border-border bg-muted/20 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{invite.label || "Default invite"}</p>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{invite.use_count} visits</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{projectName} · {clientName}</p>
                <p className="mt-1 text-xs text-muted-foreground/80">Age: {ageDays}d · {invite.use_count === 0 && ageDays > 3 ? "not opened yet" : "viewed"}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
