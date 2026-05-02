"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDashboardInsights } from "@/hooks/use-dashboard-insights";

function monthLabel(date: Date): string {
  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

function toDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function buildMonthGrid(anchor: Date): Date[] {
  const firstDay = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const startOffset = firstDay.getDay();
  const gridStart = new Date(firstDay);
  gridStart.setDate(firstDay.getDate() - startOffset);
  return Array.from({ length: 42 }, (_, i) => {
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + i);
    return day;
  });
}

export default function DashboardCalendarPage() {
  const { insights, isLoading, error } = useDashboardInsights();
  const [cursor, setCursor] = useState(() => new Date());

  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-xl bg-muted/40" />;
  }

  if (error || !insights) {
    return (
      <Card className="border-amber-300/30 bg-amber-500/10 text-amber-100">
        <CardContent className="p-5 text-sm">Calendar is temporarily unavailable.</CardContent>
      </Card>
    );
  }

  if (insights.upcomingEvents.length === 0) {
    return (
      <Card>
        <CardContent className="space-y-3 p-8 text-center">
          <h1 className="text-2xl font-semibold">Calendar</h1>
          <p className="text-sm text-muted-foreground">No upcoming shoots in the next 30 days.</p>
          <Button asChild className="mx-auto w-fit">
            <Link href="/dashboard/projects">Set event date on a shoot</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const eventsByDay = useMemo(() => {
    const map = new Map<string, typeof insights.upcomingEvents>();
    for (const event of insights.upcomingEvents) {
      const key = toDayKey(new Date(event.eventAt));
      const existing = map.get(key) ?? [];
      existing.push(event);
      map.set(key, existing);
    }
    return map;
  }, [insights.upcomingEvents]);

  const monthDays = useMemo(() => buildMonthGrid(cursor), [cursor]);
  const today = new Date();

  const monthEvents = insights.upcomingEvents
    .filter((event) => isSameMonth(new Date(event.eventAt), cursor))
    .sort((a, b) => new Date(a.eventAt).getTime() - new Date(b.eventAt).getTime());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Calendar</h1>
          <p className="text-sm text-muted-foreground">Plan shoot days, track due follow-ups, and prep delivery windows.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>
            Prev
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setCursor(new Date())}>
            Today
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}>
            Next
          </Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardContent className="p-5">
            <h2 className="mb-4 text-lg font-semibold">{monthLabel(cursor)}</h2>

            <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((label) => (
                <div key={label} className="py-1">
                  {label}
                </div>
              ))}
            </div>

            <div className="mt-2 grid grid-cols-7 gap-2">
              {monthDays.map((day) => {
                const key = toDayKey(day);
                const dayEvents = eventsByDay.get(key) ?? [];
                const inMonth = isSameMonth(day, cursor);
                const isToday = toDayKey(day) === toDayKey(today);
                return (
                  <div
                    key={key}
                    className={`min-h-[88px] rounded-xl border p-2 text-left ${
                      inMonth ? "border-border bg-card" : "border-border/50 bg-muted/20"
                    } ${isToday ? "ring-1 ring-primary/50" : ""}`}
                  >
                    <p className={`text-xs font-semibold ${inMonth ? "text-foreground" : "text-muted-foreground/60"}`}>{day.getDate()}</p>
                    {dayEvents.slice(0, 2).map((event) => (
                      <p key={`${event.projectId}-${event.eventAt}`} className="mt-1 truncate rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary">
                        {event.projectName}
                      </p>
                    ))}
                    {dayEvents.length > 2 && <p className="mt-1 text-[11px] text-muted-foreground">+{dayEvents.length - 2} more</p>}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Upcoming in {monthLabel(cursor)}</h3>
            {monthEvents.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">No shoots scheduled this month.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {monthEvents.slice(0, 8).map((event) => (
                  <div key={`${event.projectId}-${event.eventAt}`} className="rounded-xl border border-border bg-muted/20 p-3">
                    <p className="text-sm font-semibold">{event.projectName}</p>
                    <p className="text-xs text-muted-foreground">{event.clientName} · {event.eventName || "General"}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{new Date(event.eventAt).toLocaleString()}</p>
                    <Button asChild size="sm" variant="ghost" className="mt-2 h-8 px-2">
                      <Link href={`/dashboard/projects/${event.projectId}`}>Open shoot</Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
