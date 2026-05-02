"use client";

import { useCallback } from "react";

export type DashboardEvent =
  | "priority_action_click"
  | "project_open_click"
  | "analytics_view"
  | "filter_change"
  | "project_create_open"
  | "project_create_submit"
  | "project_create_success"
  | "project_create_error"
  | "project_create_next_action_click"
  | "project_edit_open"
  | "project_edit_submit"
  | "project_edit_success"
  | "project_edit_error"
  | "project_delete_open"
  | "project_delete_confirm"
  | "project_delete_success"
  | "project_delete_error"
  | "upcoming_event_click";

export function useDashboardTelemetry() {
  const track = useCallback((event: DashboardEvent, payload: Record<string, unknown> = {}) => {
    const item = { event, payload, ts: new Date().toISOString() };
    if (typeof window !== "undefined") {
      const w = window as Window & { dataLayer?: unknown[] };
      if (!w.dataLayer) w.dataLayer = [];
      w.dataLayer.push(item);
    }
    if (process.env.NODE_ENV !== "production") {
      // Lightweight instrumentation for iterative dashboard tuning.
      console.info("dashboard_event", item);
    }
  }, []);

  return { track };
}
