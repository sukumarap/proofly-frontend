"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useDashboardInsights } from "@/hooks/use-dashboard-insights";

export default function DashboardUploadsPage() {
  const { insights, isLoading, error } = useDashboardInsights();

  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-xl bg-muted/40" />;
  }

  if (error || !insights) {
    return (
      <Card className="border-amber-300/30 bg-amber-500/10 text-amber-100">
        <CardContent className="p-5 text-sm">Upload diagnostics unavailable.</CardContent>
      </Card>
    );
  }

  const uploaded = insights.rows.filter((row) => row.project.photo_count > 0);
  const empty = insights.rows.filter((row) => row.project.photo_count === 0);
  const shareBlocked = insights.rows.filter((row) => row.project.photo_count > 0 && row.invites.length === 0);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Upload Status</h1>
        <p className="text-sm text-muted-foreground">See which shoots need photos and which are ready to share.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Shoots with photos</p><p className="text-2xl font-semibold">{uploaded.length}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">No photos yet</p><p className="text-2xl font-semibold">{empty.length}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Ready, not shared yet</p><p className="text-2xl font-semibold">{shareBlocked.length}</p></CardContent></Card>
      </div>

      <Card>
        <CardContent className="space-y-3 p-5">
          <h2 className="text-lg font-semibold">Photo Status by Shoot</h2>
          {insights.rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">Create a shoot to start uploading photos.</p>
          ) : (
            insights.rows.slice(0, 12).map((row) => (
              <div key={row.project.id} className="flex items-center justify-between rounded-lg border border-border bg-muted/20 px-3 py-2">
                <div>
                  <p className="text-sm font-medium">{row.project.name}</p>
                  <p className="text-xs text-muted-foreground">{row.project.client_name}</p>
                </div>
                <span className="text-sm text-muted-foreground">{row.project.photo_count} photos</span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
