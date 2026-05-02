import { apiClient } from "@/lib/api";
import type { Invite, PaginatedList, Project } from "@/types";

export interface ProjectInsightRow {
  project: Project;
  invites: Invite[];
}

export type InsightSeverity = "low" | "medium" | "high";
export type NextAction = "upload_photos" | "share_gallery" | "follow_up_client" | "monitor_review";

export interface DashboardInsights {
  rows: ProjectInsightRow[];
  warnings: string[];
  totals: {
    projects: number;
    activeProjects: number;
    uploadedProjects: number;
    sharedProjects: number;
    selectedProjects: number;
    photoCount: number;
    inviteCount: number;
    invitesUsed: number;
  };
  kpis: {
    uploadRate: number;
    shareRate: number;
    openRate: number;
    selectionRate: number;
  };
  funnel: Array<{ label: string; value: number; conversionPct: number }>;
  trendSeries: Array<{ period: string; created: number; shared: number; opened: number }>;
  lagStats: {
    inferred: boolean;
    medianDaysToOpen: number;
    p95DaysToOpen: number;
    buckets: { noOpen: number; openedWithin2d: number; openedWithin7d: number; openedAfter7d: number };
  };
  staleProjects: Array<{ projectId: string; projectName: string; stage: string; stageAgeDays: number; severity: InsightSeverity }>;
  priorityQueue: Array<{
    projectId: string;
    projectName: string;
    clientName: string;
    severity: InsightSeverity;
    nextAction: NextAction;
    stageAgeDays: number;
    visits: number;
    reason: string;
  }>;
  recentActivity: Array<{
    id: string;
    type: "invite_created" | "invite_used";
    projectName: string;
    label: string;
    timestamp: string;
  }>;
  upcomingEvents: Array<{
    projectId: string;
    projectName: string;
    clientName: string;
    eventName: string;
    eventAt: string;
    daysUntil: number;
  }>;
}

type PriorityItem = DashboardInsights["priorityQueue"][number];

async function safeInvites(projectId: string): Promise<{ invites: Invite[]; failed: boolean }> {
  try {
    const invites = await apiClient.get<Invite[]>(`/v1/projects/${projectId}/invites`);
    return { invites, failed: false };
  } catch {
    return { invites: [], failed: true };
  }
}

function daysSince(timestamp: string): number {
  const now = Date.now();
  const then = new Date(timestamp).getTime();
  if (Number.isNaN(then)) return 0;
  return Math.max(0, Math.floor((now - then) / (1000 * 60 * 60 * 24)));
}

function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const rank = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(rank, sorted.length - 1))];
}

function pct(value: number, total: number): number {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

function daysUntil(timestamp: string): number {
  const now = new Date();
  const target = new Date(timestamp);
  if (Number.isNaN(target.getTime())) return Number.MAX_SAFE_INTEGER;
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function computeDashboardInsights(rows: ProjectInsightRow[], warnings: string[] = []): DashboardInsights {
  const totals = rows.reduce(
    (acc, row) => {
      const visits = row.invites.reduce((sum, invite) => sum + invite.use_count, 0);
      acc.projects += 1;
      if (row.project.status !== "COMPLETED" && row.project.status !== "EXPIRED") acc.activeProjects += 1;
      if (row.project.photo_count > 0) acc.uploadedProjects += 1;
      if (row.invites.length > 0) acc.sharedProjects += 1;
      if (visits > 0) acc.selectedProjects += 1;
      acc.photoCount += row.project.photo_count;
      acc.inviteCount += row.invites.length;
      acc.invitesUsed += visits;
      return acc;
    },
    {
      projects: 0,
      activeProjects: 0,
      uploadedProjects: 0,
      sharedProjects: 0,
      selectedProjects: 0,
      photoCount: 0,
      inviteCount: 0,
      invitesUsed: 0,
    },
  );

  const kpis = {
    uploadRate: pct(totals.uploadedProjects, totals.projects),
    shareRate: pct(totals.sharedProjects, totals.uploadedProjects),
    openRate: pct(totals.selectedProjects, totals.sharedProjects),
    selectionRate: pct(totals.selectedProjects, totals.projects),
  };

  const funnel = [
    { label: "Created", value: totals.projects, conversionPct: 100 },
    { label: "Uploaded", value: totals.uploadedProjects, conversionPct: pct(totals.uploadedProjects, totals.projects) },
    { label: "Shared", value: totals.sharedProjects, conversionPct: pct(totals.sharedProjects, totals.uploadedProjects) },
    { label: "Client Opened", value: totals.selectedProjects, conversionPct: pct(totals.selectedProjects, totals.sharedProjects) },
  ];

  const periods = new Map<string, { created: number; shared: number; opened: number }>();
  rows.forEach((row) => {
    const period = row.project.created_at.slice(0, 7);
    const current = periods.get(period) ?? { created: 0, shared: 0, opened: 0 };
    current.created += 1;
    if (row.invites.length > 0) current.shared += 1;
    if (row.invites.some((invite) => invite.use_count > 0)) current.opened += 1;
    periods.set(period, current);
  });
  const trendSeries = Array.from(periods.entries())
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([period, data]) => ({ period, ...data }));

  const lagDays: number[] = [];
  const lagBuckets = { noOpen: 0, openedWithin2d: 0, openedWithin7d: 0, openedAfter7d: 0 };
  rows.forEach((row) => {
    const visits = row.invites.reduce((sum, invite) => sum + invite.use_count, 0);
    const ageDays = daysSince(row.project.created_at);
    if (row.invites.length === 0 || visits === 0) {
      lagBuckets.noOpen += 1;
      return;
    }
    lagDays.push(ageDays);
    if (ageDays <= 2) lagBuckets.openedWithin2d += 1;
    else if (ageDays <= 7) lagBuckets.openedWithin7d += 1;
    else lagBuckets.openedAfter7d += 1;
  });

  const staleProjects = rows
    .map((row) => {
      const visits = row.invites.reduce((sum, invite) => sum + invite.use_count, 0);
      const age = daysSince(row.project.created_at);
      let stage = "healthy";
      let severity: InsightSeverity = "low";

      if (row.project.photo_count === 0 && age >= 2) {
        stage = "awaiting_upload";
        severity = age > 5 ? "high" : "medium";
      } else if (row.project.photo_count > 0 && row.invites.length === 0 && age >= 2) {
        stage = "awaiting_share";
        severity = age > 5 ? "high" : "medium";
      } else if (row.invites.length > 0 && visits === 0 && age >= 3) {
        stage = "awaiting_client_open";
        severity = age > 7 ? "high" : "medium";
      }

      return {
        projectId: row.project.id,
        projectName: row.project.name,
        stage,
        stageAgeDays: age,
        severity,
      };
    })
    .filter((item) => item.stage !== "healthy")
    .sort((a, b) => b.stageAgeDays - a.stageAgeDays)
    .slice(0, 8);

  const priorityQueue: PriorityItem[] = rows
    .map((row): PriorityItem => {
      const age = daysSince(row.project.created_at);
      const visits = row.invites.reduce((sum, invite) => sum + invite.use_count, 0);
      if (row.project.photo_count === 0) {
        return {
          projectId: row.project.id,
          projectName: row.project.name,
          clientName: row.project.client_name,
          severity: (age > 5 ? "high" : "medium") as InsightSeverity,
          nextAction: "upload_photos" as const,
          stageAgeDays: age,
          visits,
          reason: "Shoot has no uploaded photos.",
        };
      }
      if (row.invites.length === 0) {
        return {
          projectId: row.project.id,
          projectName: row.project.name,
          clientName: row.project.client_name,
          severity: (age > 5 ? "high" : "medium") as InsightSeverity,
          nextAction: "share_gallery" as const,
          stageAgeDays: age,
          visits,
          reason: "Photos uploaded but no invite sent.",
        };
      }
      if (visits === 0) {
        return {
          projectId: row.project.id,
          projectName: row.project.name,
          clientName: row.project.client_name,
          severity: (age > 7 ? "high" : "medium") as InsightSeverity,
          nextAction: "follow_up_client" as const,
          stageAgeDays: age,
          visits,
          reason: "Invite sent but client has not opened the gallery.",
        };
      }
      return {
        projectId: row.project.id,
        projectName: row.project.name,
        clientName: row.project.client_name,
        severity: "low" as const,
        nextAction: "monitor_review" as const,
        stageAgeDays: age,
        visits,
        reason: "Client is actively reviewing.",
      };
    })
    .sort((a, b) => {
      const weight: Record<InsightSeverity, number> = { high: 3, medium: 2, low: 1 };
      if (weight[a.severity] !== weight[b.severity]) return weight[b.severity] - weight[a.severity];
      return b.stageAgeDays - a.stageAgeDays;
    })
    .slice(0, 10);

  const recentActivity = rows
    .flatMap((row) =>
      row.invites.flatMap((invite) => {
        const base = {
          projectName: row.project.name,
          label: invite.label || "Default invite",
        };
        const events: DashboardInsights["recentActivity"] = [
          {
            id: `${invite.id}-created`,
            type: "invite_created",
            timestamp: invite.created_at,
            ...base,
          },
        ];
        if (invite.use_count > 0) {
          events.push({
            id: `${invite.id}-used`,
            type: "invite_used",
            timestamp: invite.created_at,
            ...base,
          });
        }
        return events;
      }),
    )
    .sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1))
    .slice(0, 8);

  const upcomingEvents = rows
    .filter((row) => row.project.event_at)
    .map((row) => ({
      projectId: row.project.id,
      projectName: row.project.name,
      clientName: row.project.client_name,
      eventName: row.project.event_name,
      eventAt: row.project.event_at as string,
      daysUntil: daysUntil(row.project.event_at as string),
    }))
    .filter((item) => item.daysUntil >= 0 && item.daysUntil <= 30)
    .sort((a, b) => a.daysUntil - b.daysUntil)
    .slice(0, 8);

  return {
    rows,
    warnings,
    totals,
    kpis,
    funnel,
    trendSeries,
    lagStats: {
      inferred: true,
      medianDaysToOpen: percentile(lagDays, 50),
      p95DaysToOpen: percentile(lagDays, 95),
      buckets: lagBuckets,
    },
    staleProjects,
    priorityQueue,
    recentActivity,
    upcomingEvents,
  };
}

export async function fetchDashboardInsights(): Promise<DashboardInsights> {
  const projectsPage = await apiClient.get<PaginatedList<Project>>("/v1/projects");
  const projects = projectsPage.items;

  const inviteResults = await Promise.all(projects.map((p) => safeInvites(p.id)));
  const warningCount = inviteResults.filter((result) => result.failed).length;
  const warnings =
    warningCount > 0
      ? [`Some invite analytics are unavailable for ${warningCount} project${warningCount > 1 ? "s" : ""}.`]
      : [];

  const rows = projects.map((project, i) => ({ project, invites: inviteResults[i].invites }));
  return computeDashboardInsights(rows, warnings);
}
