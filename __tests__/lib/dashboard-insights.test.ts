import { computeDashboardInsights, type ProjectInsightRow } from "@/lib/dashboard-insights";
import type { Invite, Project } from "@/types";

function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    id: overrides.id ?? "p1",
    org_id: "org1",
    created_by: "u1",
    name: overrides.name ?? "Project",
    client_name: overrides.client_name ?? "Client",
    event_name: overrides.event_name ?? "Event",
    event_at: overrides.event_at ?? null,
    status: overrides.status ?? "READY",
    photo_count: overrides.photo_count ?? 0,
    created_at: overrides.created_at ?? new Date().toISOString(),
    updated_at: overrides.updated_at ?? new Date().toISOString(),
  };
}

function makeInvite(overrides: Partial<Invite> = {}): Invite {
  return {
    id: overrides.id ?? "i1",
    project_id: overrides.project_id ?? "p1",
    token: overrides.token ?? "token",
    label: overrides.label ?? "Main",
    is_active: true,
    max_uses: null,
    use_count: overrides.use_count ?? 0,
    expires_at: null,
    created_at: overrides.created_at ?? new Date().toISOString(),
  };
}

describe("computeDashboardInsights", () => {
  test("handles empty rows", () => {
    const insights = computeDashboardInsights([]);
    expect(insights.totals.projects).toBe(0);
    expect(insights.kpis.uploadRate).toBe(0);
    expect(insights.funnel[0].value).toBe(0);
    expect(insights.priorityQueue).toHaveLength(0);
  });

  test("computes funnel and rates for mixed project stages", () => {
    const rows: ProjectInsightRow[] = [
      { project: makeProject({ id: "p1", photo_count: 0 }), invites: [] },
      { project: makeProject({ id: "p2", photo_count: 10 }), invites: [] },
      { project: makeProject({ id: "p3", photo_count: 12 }), invites: [makeInvite({ id: "i3", project_id: "p3", use_count: 3 })] },
    ];

    const insights = computeDashboardInsights(rows);
    expect(insights.totals.projects).toBe(3);
    expect(insights.totals.uploadedProjects).toBe(2);
    expect(insights.totals.sharedProjects).toBe(1);
    expect(insights.totals.selectedProjects).toBe(1);
    expect(insights.kpis.uploadRate).toBe(67);
    expect(insights.kpis.shareRate).toBe(50);
    expect(insights.kpis.openRate).toBe(100);
  });

  test("creates priority queue with action mapping", () => {
    const oldDate = new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString();
    const rows: ProjectInsightRow[] = [
      { project: makeProject({ id: "p1", name: "Need Upload", created_at: oldDate, photo_count: 0 }), invites: [] },
      { project: makeProject({ id: "p2", name: "Need Share", created_at: oldDate, photo_count: 5 }), invites: [] },
      { project: makeProject({ id: "p3", name: "Need Followup", created_at: oldDate, photo_count: 5 }), invites: [makeInvite({ id: "i3", project_id: "p3", use_count: 0 })] },
    ];

    const insights = computeDashboardInsights(rows);
    expect(insights.priorityQueue.map((q) => q.nextAction)).toEqual(
      expect.arrayContaining(["upload_photos", "share_gallery", "follow_up_client"]),
    );
    expect(insights.staleProjects.length).toBeGreaterThan(0);
  });

  test("includes events happening in next 30 days", () => {
    const upcoming = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
    const farFuture = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString();
    const rows: ProjectInsightRow[] = [
      { project: makeProject({ id: "p1", event_at: upcoming }), invites: [] },
      { project: makeProject({ id: "p2", event_at: farFuture }), invites: [] },
    ];

    const insights = computeDashboardInsights(rows);
    expect(insights.upcomingEvents).toHaveLength(1);
    expect(insights.upcomingEvents[0].projectId).toBe("p1");
  });
});
