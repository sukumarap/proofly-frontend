"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDashboardInsights } from "@/hooks/use-dashboard-insights";

export default function DashboardDeliveriesPage() {
  const { insights, isLoading, error } = useDashboardInsights();

  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-xl bg-muted/40" />;
  }

  if (error || !insights) {
    return (
      <Card className="border-amber-300/30 bg-amber-500/10 text-amber-100">
        <CardContent className="p-5 text-sm">Deliveries are temporarily unavailable.</CardContent>
      </Card>
    );
  }

  const deliveryRows = insights.rows
    .filter((row) => row.project.photo_count > 0)
    .map((row) => ({
      projectId: row.project.id,
      projectName: row.project.name,
      clientName: row.project.client_name,
      visits: row.invites.reduce((sum, invite) => sum + invite.use_count, 0),
      links: row.invites.length,
      status: row.project.status,
      updatedAt: row.project.updated_at,
    }))
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));

  if (deliveryRows.length === 0) {
    return (
      <Card>
        <CardContent className="space-y-3 p-8 text-center">
          <h1 className="text-2xl font-semibold">Deliveries</h1>
          <p className="text-sm text-muted-foreground">No shoots with photos yet. Upload photos to a shoot first, then share with your client.</p>
          <Button asChild className="mx-auto w-fit">
            <Link href="/dashboard/uploads">Upload Photos</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Deliveries</h1>
        <p className="text-sm text-muted-foreground">Shoots with photos ready to share with your clients.</p>
      </div>

      <div className="space-y-3">
        {deliveryRows.map((row) => (
          <Card key={row.projectId}>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="text-base font-semibold">{row.projectName}</p>
                <p className="text-sm text-muted-foreground">{row.clientName || "Client"} · {row.links} links · {row.visits} visits</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-muted px-3 py-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">{row.status}</span>
                <Button asChild size="sm" variant="secondary">
                  <Link href={`/dashboard/projects/${row.projectId}`}>Open shoot</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
