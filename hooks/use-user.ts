"use client";

import { useAuth } from "@clerk/nextjs";
import useSWR from "swr";
import { apiClient } from "@/lib/api";
import type { UserProfile } from "@/types";

/**
 * Fetch current user's profile from backend.
 * Gated on Clerk readiness — only fires after isLoaded && isSignedIn.
 */
export function useUser() {
  const { isLoaded, isSignedIn } = useAuth();

  const { data, error, isLoading, mutate } = useSWR<UserProfile>(
    isLoaded && isSignedIn ? "/v1/users/me" : null,
    () => apiClient.get<UserProfile>("/v1/users/me"),
    { revalidateOnFocus: false, shouldRetryOnError: false },
  );

  return { user: data ?? null, error, isLoading: !isLoaded || isLoading, mutate };
}
