"use client";

import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiClient } from "@/lib/api";
import {
  applyResolvedTheme,
  getSystemPrefersDark,
  readStoredThemePreference,
  resolveTheme,
  type ResolvedTheme,
  type ThemePreference,
  type ThemeSource,
  type ThemeSyncStatus,
  writeStoredThemePreference,
} from "@/lib/theme";

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  source: ThemeSource;
  syncStatus: ThemeSyncStatus;
  setThemePreference: (next: ThemePreference, options?: { syncRemote?: boolean }) => Promise<void>;
  syncFromServerPreference: (serverPreference: string | null | undefined) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialPreference(): ThemePreference {
  return readStoredThemePreference() ?? "system";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>(getInitialPreference);
  const [syncStatus, setSyncStatus] = useState<ThemeSyncStatus>("idle");
  const [serverHydrated, setServerHydrated] = useState(false);

  const applyPreference = useCallback((next: ThemePreference) => {
    setPreference(next);
    writeStoredThemePreference(next);
    const resolved = resolveTheme(next, getSystemPrefersDark());
    applyResolvedTheme(resolved);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (preference !== "system") return;
      applyResolvedTheme(resolveTheme("system", media.matches));
    };

    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [preference]);

  const setThemePreference = useCallback(
    async (next: ThemePreference, options?: { syncRemote?: boolean }) => {
      const previous = preference;
      applyPreference(next);

      if (!options?.syncRemote) {
        setSyncStatus("idle");
        return;
      }

      setSyncStatus("saving");
      try {
        await apiClient.patch("/v1/users/me", { theme_preference: next });
        setSyncStatus("idle");
      } catch (error) {
        applyPreference(previous);
        setSyncStatus("error");
        throw error;
      }
    },
    [applyPreference, preference],
  );

  const syncFromServerPreference = useCallback(
    (serverPreference: string | null | undefined) => {
      if (serverHydrated) return;
      setServerHydrated(true);

      const stored = readStoredThemePreference();
      if (stored) {
        applyPreference(stored);
        return;
      }

      if (serverPreference === "system" || serverPreference === "dark" || serverPreference === "light") {
        applyPreference(serverPreference);
        return;
      }

      applyPreference("system");
    },
    [applyPreference, serverHydrated],
  );

  const resolvedTheme = useMemo(() => resolveTheme(preference, getSystemPrefersDark()), [preference]);
  const source: ThemeSource = preference === "system" ? "system" : "user_override";

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      resolvedTheme,
      source,
      syncStatus,
      setThemePreference,
      syncFromServerPreference,
    }),
    [preference, resolvedTheme, source, syncStatus, setThemePreference, syncFromServerPreference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemePreference() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useThemePreference must be used inside ThemeProvider");
  }
  return ctx;
}
