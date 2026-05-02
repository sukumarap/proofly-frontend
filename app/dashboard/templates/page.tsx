"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function DashboardTemplatesPage() {
  return (
    <Card>
      <CardContent className="space-y-3 p-8">
        <h1 className="text-2xl font-semibold">Templates</h1>
        <p className="text-sm text-muted-foreground">Save reusable invite settings, gallery defaults, and communication presets.</p>
        <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
          No templates yet. Templates let you reuse gallery settings and save time across shoots.
        </div>
        <Button asChild>
          <Link href="/dashboard/invites">Create a share-link preset</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
