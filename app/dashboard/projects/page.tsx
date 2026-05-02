"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { mutate as mutateGlobal } from "swr";

import { EmptyStateCard } from "@/components/ftue/empty-state-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDashboardInsights } from "@/hooks/use-dashboard-insights";
import { useDashboardTelemetry } from "@/hooks/use-dashboard-telemetry";
import { useFtue } from "@/hooks/use-ftue";
import {
  createProject,
  formatProjectStatus,
  mapProjectCreateError,
  type CreateProjectUIState,
  type ProjectCreateInput,
  validateProjectCreateInput,
} from "@/lib/projects";
import { DateTimePicker } from "@/components/ui/datetime-picker";

export default function DashboardProjectsPage() {
  const { insights, isLoading, error, mutate } = useDashboardInsights();
  const { track } = useDashboardTelemetry();
  const { patch, track: trackFtue } = useFtue();
  const router = useRouter();

  const [showCreate, setShowCreate] = useState(false);
  const [source, setSource] = useState("projects_page");
  const [uiState, setUiState] = useState<CreateProjectUIState>("idle");
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectCreateInput>({
    name: "",
    client_name: "",
    client_email: "",
    client_phone: "",
    event_name: "",
    event_at: null,
  });
  const [filterMode, setFilterMode] = useState<"all" | "upcoming" | "no_date">("all");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ProjectCreateInput, string>>>({});

  const canSubmit = useMemo(() => uiState !== "submitting", [uiState]);

  const openCreate = (eventSource: string) => {
    setShowCreate(true);
    setSource(eventSource);
    setUiState("idle");
    setGlobalError(null);
    setFieldErrors({});
    track("project_create_open", { source: eventSource });
  };

  const onCreate = async () => {
    const nextErrors = validateProjectCreateInput(form);
    setFieldErrors(nextErrors);
    setGlobalError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setUiState("submitting");
    track("project_create_submit", { source });

    try {
      const created = await createProject(form);
      setUiState("success");
      track("project_create_success", { source, project_id: created.id });

      patch((prev) => ({
        ...prev,
        projects: [
          {
            id: created.id,
            name: created.name,
            clientName: created.client_name || "",
            eventType: created.event_name || "General",
            createdAt: created.created_at,
            images: [],
            shareLink: null,
            sharedAt: null,
          },
          ...prev.projects.filter((p) => p.id !== created.id),
        ],
        activeProjectId: created.id,
        checklist: { ...prev.checklist, project: true },
        onboardingStep: "upload",
      }));
      trackFtue("project_created", { project_id: created.id, source });

      await mutate();
      await mutateGlobal("/dashboard/insights");

      router.push(`/dashboard/projects/${created.id}`);
    } catch (err) {
      const mapped = mapProjectCreateError(err);
      setFieldErrors(mapped.fieldErrors);
      setGlobalError(mapped.globalError);
      setUiState("error");
      track("project_create_error", { source, message: mapped.globalError });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Shoots</h1>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-36 animate-pulse rounded-xl bg-muted/40" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !insights) {
    return (
      <Card className="border-amber-300/30 bg-amber-500/10 text-amber-100">
        <CardContent className="p-5 text-sm">Shoots are temporarily unavailable.</CardContent>
      </Card>
    );
  }

  const queue = new Map(insights.priorityQueue.map((item) => [item.projectId, item]));
  const now = new Date();
  const rows = [...insights.rows]
    .filter(({ project }) => {
      if (filterMode === "all") return true;
      if (filterMode === "no_date") return !project.event_at;
      if (!project.event_at) return false;
      const eventAt = new Date(project.event_at);
      if (Number.isNaN(eventAt.getTime())) return false;
      const diffDays = Math.ceil((eventAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= 30;
    })
    .sort((a, b) => {
      if (a.project.event_at && b.project.event_at) {
        return new Date(a.project.event_at).getTime() - new Date(b.project.event_at).getTime();
      }
      if (a.project.event_at) return -1;
      if (b.project.event_at) return 1;
      return new Date(b.project.created_at).getTime() - new Date(a.project.created_at).getTime();
    });

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Workspace</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Shoots</h1>
          <p className="text-muted-foreground">Manage your shoots, track deliveries, and share galleries with clients.</p>
        </div>
        <Button onClick={() => openCreate("header_cta")} className="rounded-xl shadow-md h-11 px-6 font-bold">
          Create shoot
        </Button>
      </div>

      <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-border/70 bg-card/70 p-1">
        <Button size="sm" variant={filterMode === "all" ? "secondary" : "ghost"} className="rounded-lg" onClick={() => setFilterMode("all")}>All Shoots</Button>
        <Button size="sm" variant={filterMode === "upcoming" ? "secondary" : "ghost"} className="rounded-lg" onClick={() => setFilterMode("upcoming")}>Next 30 Days</Button>
        <Button size="sm" variant={filterMode === "no_date" ? "secondary" : "ghost"} className="rounded-lg" onClick={() => setFilterMode("no_date")}>No Date</Button>
      </div>

      {showCreate && (
        <Card className="border-primary/20 bg-card text-foreground shadow-2xl ring-1 ring-primary/5">
          <CardContent className="space-y-6 p-8">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold tracking-tight">New Shoot</h2>
              <p className="text-sm text-muted-foreground">Define the basics of your shoot. You can add photos later.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="name" className="text-xs font-bold uppercase tracking-widest text-muted-foreground/80">Shoot name</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder="e.g. Johnson Wedding Shoot"
                  className="rounded-xl h-11 border-border focus:ring-primary/20"
                  maxLength={120}
                />
                {fieldErrors.name && <p className="text-xs text-red-500 font-medium">{fieldErrors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="client_name" className="text-xs font-bold uppercase tracking-widest text-muted-foreground/80">Client name</Label>
                <Input
                  id="client_name"
                  value={form.client_name}
                  onChange={(event) => setForm((prev) => ({ ...prev, client_name: event.target.value }))}
                  placeholder="e.g. Priya & Arjun"
                  className="rounded-xl h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="event_name" className="text-xs font-bold uppercase tracking-widest text-muted-foreground/80">Event type</Label>
                <Input
                  id="event_name"
                  value={form.event_name}
                  onChange={(event) => setForm((prev) => ({ ...prev, event_name: event.target.value }))}
                  placeholder="e.g. Engagement"
                  className="rounded-xl h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="client_email" className="text-xs font-bold uppercase tracking-widest text-muted-foreground/80">Client email</Label>
                <Input
                  id="client_email"
                  value={form.client_email}
                  onChange={(event) => setForm((prev) => ({ ...prev, client_email: event.target.value }))}
                  placeholder="client@example.com"
                  className="rounded-xl h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="client_phone" className="text-xs font-bold uppercase tracking-widest text-muted-foreground/80">Client WhatsApp</Label>
                <Input
                  id="client_phone"
                  value={form.client_phone}
                  onChange={(event) => setForm((prev) => ({ ...prev, client_phone: event.target.value }))}
                  placeholder="+1234567890"
                  className="rounded-xl h-11"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="event_datetime" className="text-xs font-bold uppercase tracking-widest text-muted-foreground/80">Event date & time</Label>
                <DateTimePicker
                  value={form.event_at || ""}
                  onChange={(value) => setForm((prev) => ({ ...prev, event_at: value }))}
                />
              </div>
            </div>

            {globalError && <p className="text-sm text-red-500 font-medium">{globalError}</p>}

            <div className="flex gap-3 pt-2">
              <Button onClick={onCreate} disabled={!canSubmit} className="rounded-xl h-11 px-8 shadow-md">
                {uiState === "submitting" ? "Creating..." : "Create shoot"}
              </Button>
              <Button variant="ghost" onClick={() => setShowCreate(false)} disabled={uiState === "submitting"} className="rounded-xl h-11">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {rows.length === 0 && insights.rows.length === 0 ? (
        <EmptyStateCard
          title="Start your first shoot"
          description="Transform your shoots into professional, client-ready galleries in minutes."
          action={<Button onClick={() => openCreate("empty_state")} className="rounded-xl shadow-lg h-12 px-8 font-bold text-base">Create shoot</Button>}
        />
      ) : rows.length === 0 ? (
        <Card className="border-dashed bg-transparent">
          <CardContent className="p-10 text-center">
            <p className="text-sm text-muted-foreground">No shoots match the selected filter.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ project, invites }) => {
            const totalVisits = invites.reduce((sum, invite) => sum + invite.use_count, 0);
            const queued = queue.get(project.id);

            return (
              <Card key={project.id} className="group overflow-hidden border-border bg-card transition-all hover:shadow-soft hover:border-primary/20">
                {/* Visual Placeholder for Cover Image */}
                <div className="aspect-[16/9] w-full bg-gradient-to-br from-primary/10 via-primary/5 to-muted p-6 flex flex-col justify-end">
                   <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        project.status === "READY" ? "bg-emerald-100 text-emerald-700" : "bg-primary/10 text-primary"
                      }`}>
                        {formatProjectStatus(project.status)}
                      </span>
                   </div>
                </div>

                <CardContent className="space-y-4 p-5">
                  <div className="min-w-0">
                    <h3 className="line-clamp-1 text-lg font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">{project.name}</h3>
                    <p className="text-sm font-medium text-muted-foreground">{project.client_name || "Untitled Client"} · {project.event_name || "Personal Shoot"}</p>
                  </div>

                  <div className="flex items-center gap-4 text-[11px] font-bold uppercase tracking-widest text-muted-foreground/60">
                    <span>{project.photo_count} Photos</span>
                    <span>{invites.length} Shared</span>
                    <span>{totalVisits} Visits</span>
                  </div>

                  {queued && (
                    <div className="rounded-xl bg-primary/5 border border-primary/10 px-3 py-2 text-[11px] font-bold text-primary flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                      Next Action: {queued.reason}
                    </div>
                  )}

                  <Button asChild variant="secondary" className="w-full rounded-xl h-10 shadow-sm border-transparent hover:border-primary/20">
                    <Link
                      href={`/dashboard/projects/${project.id}`}
                      onClick={() => track("project_open_click", { project_id: project.id })}
                    >
                      Open shoot
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
