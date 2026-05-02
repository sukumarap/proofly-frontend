"use client";

import useSWR from "swr";

import { fetchDashboardInsights } from "@/lib/dashboard-insights";

export function useDashboardInsights() {
  const { data, error, isLoading, mutate } = useSWR("/dashboard/insights", fetchDashboardInsights, {
    revalidateOnFocus: true,
  });

  return { insights: data, error, isLoading, mutate };
}
