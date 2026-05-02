"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function DashboardAutomationsPage() {
  return (
    <Card>
      <CardContent className="space-y-3 p-8">
        <h1 className="text-2xl font-semibold">Automations</h1>
        <p className="text-sm text-muted-foreground">Create repeatable studio actions like reminders, follow-ups, and delivery nudges.</p>
        <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
          No automations configured yet. Start with a reminder for clients who have not opened shared links.
        </div>
        <Button asChild>
          <Link href="/dashboard/clients">Open follow-up queue</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
