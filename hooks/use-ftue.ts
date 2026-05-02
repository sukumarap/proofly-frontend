"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
  checklistProgress,
  createDefaultState,
  readFtueState,
  setActivationCookie,
  trackFtueEvent,
  updateFtueState,
  writeFtueState,
} from "@/lib/ftue/store";
import type { FtueEventName, FtueState } from "@/lib/ftue/types";

export function useFtue() {
  const { user, loading: authLoading } = useAuth();
  const [state, setState] = useState<FtueState>(createDefaultState());
  const [ready, setReady] = useState(false);

  const userId = user?.id ?? null;

  useEffect(() => {
    if (authLoading) return;
    if (!userId) {
      setReady(true);
      setState(createDefaultState());
      return;
    }

    const existing = readFtueState(userId);
    const shouldTrackStart =
      existing.projects.length === 0 && existing.onboardingStep === "welcome" && !existing.activatedAt;
    writeFtueState(userId, existing);
    setState(existing);
    setReady(true);
    if (shouldTrackStart) {
      trackFtueEvent(userId, "onboarding_started");
    }
  }, [authLoading, userId]);

  const patch = useCallback(
    (updater: (prev: FtueState) => FtueState) => {
      if (!userId) return;
      const next = updateFtueState(userId, updater);
      if (next.activatedAt) setActivationCookie(true);
      setState(next);
    },
    [userId],
  );

  const track = useCallback(
    (event: FtueEventName, payload: Record<string, unknown> = {}) => {
      if (!userId) return;
      const startedMs = Date.parse(state.startedAt);
      const timeSinceSignupSec = Number.isFinite(startedMs)
        ? Math.max(0, Math.round((Date.now() - startedMs) / 1000))
        : undefined;
      trackFtueEvent(userId, event, {
        project_id: state.activeProjectId,
        time_since_signup_sec: timeSinceSignupSec,
        ...payload,
      });
    },
    [state.activeProjectId, state.startedAt, userId],
  );

  const progress = useMemo(() => checklistProgress(state), [state]);

  return {
    user,
    userId,
    authLoading,
    ready,
    state,
    progress,
    patch,
    track,
  };
}
