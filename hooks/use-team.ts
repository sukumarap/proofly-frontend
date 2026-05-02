"use client";

import useSWR from "swr";
import { apiClient } from "@/lib/api";
import type { OrgMember } from "@/types";

export function useTeam() {
  const { data, error, isLoading, mutate } = useSWR<OrgMember[]>(
    "/v1/team/members",
    () => apiClient.get<OrgMember[]>("/v1/team/members"),
    { revalidateOnFocus: false },
  );
  return { members: data ?? [], error, isLoading, mutate };
}
