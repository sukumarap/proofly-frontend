"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useDashboardInsights } from "@/hooks/use-dashboard-insights";

export default function DashboardClientsPage() {
  const { insights, isLoading, error } = useDashboardInsights();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-muted" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (error || !insights) {
    return (
      <Card className="border-amber-200 bg-amber-50 text-amber-900 shadow-sm">
        <CardContent className="p-6 text-sm font-medium">Client insights are temporarily unavailable.</CardContent>
      </Card>
    );
  }

  const clients = new Map<string, { name: string; projects: number; photos: number; shares: number; visits: number; stalled: number }>();

  insights.rows.forEach((row) => {
    const key = row.project.client_name || "Untitled Client";
    const entry = clients.get(key) ?? { name: key, projects: 0, photos: 0, shares: 0, visits: 0, stalled: 0 };
    entry.projects += 1;
    entry.photos += row.project.photo_count;
    entry.shares += row.invites.length;
    entry.visits += row.invites.reduce((sum, invite) => sum + invite.use_count, 0);
    if (row.invites.length > 0 && row.invites.reduce((sum, invite) => sum + invite.use_count, 0) === 0) entry.stalled += 1;
    clients.set(key, entry);
  });

  const clientRows = Array.from(clients.values()).sort((a, b) => b.stalled - a.stalled || b.visits - a.visits);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col gap-1 px-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Relationships</p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Clients</h1>
        <p className="text-muted-foreground">All your clients, their shoots, and gallery activity.</p>
      </div>

      <Card className="overflow-hidden border-border/70 bg-card/80 text-foreground shadow-soft backdrop-blur">
        <CardContent className="p-0">
          {clientRows.length === 0 ? (
            <div className="p-20 text-center">
              <p className="text-sm font-medium text-muted-foreground">No client activity recorded yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {clientRows.map((client) => (
                <div key={client.name} className="grid grid-cols-1 md:grid-cols-6 items-center gap-4 p-6 transition-colors hover:bg-muted/30">
                  <div className="col-span-1 md:col-span-2">
                    <p className="font-bold text-lg text-foreground">{client.name}</p>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">{client.projects} total shoots</p>
                  </div>
                  <div className="text-sm font-medium text-muted-foreground/80">
                    <span className="block text-[10px] font-bold uppercase tracking-widest opacity-50 mb-1">Engagement</span>
                    {client.visits} Gallery visits
                  </div>
                  <div className="text-sm font-medium text-muted-foreground/80">
                    <span className="block text-[10px] font-bold uppercase tracking-widest opacity-50 mb-1">Follow-up</span>
                    {client.stalled} awaiting response
                  </div>
                  <div className="md:col-span-2 text-right">
                    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold border ${
                      client.stalled > 0 
                        ? "bg-red-50 text-red-700 border-red-100" 
                        : "bg-emerald-50 text-emerald-700 border-emerald-100"
                    }`}>
                      <div className={`h-1.5 w-1.5 rounded-full ${client.stalled > 0 ? "bg-red-500" : "bg-emerald-500"}`} />
                      {client.stalled > 0 ? "Needs Follow-up" : "All Clear"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
