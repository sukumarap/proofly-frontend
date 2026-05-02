export type ThemePreference = "system" | "dark" | "light";
export type ResolvedTheme = "dark" | "light";
export type ThemeSource = "system" | "user_override";
export type ThemeSyncStatus = "idle" | "saving" | "error";

export const THEME_STORAGE_KEY = "proofly_theme_preference";

export function isThemePreference(value: string | null | undefined): value is ThemePreference {
  return value === "system" || value === "dark" || value === "light";
}

export function resolveTheme(preference: ThemePreference, prefersDark: boolean): ResolvedTheme {
  if (preference === "system") {
    return prefersDark ? "dark" : "light";
  }
  return preference;
}

export function getSystemPrefersDark(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function readStoredThemePreference(): ThemePreference | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
  return isThemePreference(raw) ? raw : null;
}

export function writeStoredThemePreference(preference: ThemePreference): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(THEME_STORAGE_KEY, preference);
}

export function applyResolvedTheme(resolved: ResolvedTheme): void {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", resolved === "dark");
}
