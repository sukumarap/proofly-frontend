"use client";

import { useState } from "react";
import { Monitor, Moon, Palette, Sun } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { useThemePreference } from "@/components/theme/theme-provider";
import type { ThemePreference } from "@/lib/theme";

export function UserMenu() {
  const { preference, setThemePreference } = useThemePreference();
  const [open, setOpen] = useState(false);

  const themeOptions: Array<{ value: ThemePreference; label: string; icon: typeof Sun }> = [
    { value: "system", label: "System", icon: Monitor },
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
  ];

  return (
    <div className="relative flex items-center gap-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:text-foreground"
        aria-label="Open appearance settings"
      >
        <Palette className="h-4 w-4" />
      </button>
      <UserButton afterSignOutUrl="/login" userProfileUrl="/dashboard/settings" />

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-11 top-full z-20 mt-2 w-60 rounded-xl border border-border bg-card py-1 shadow-xl">
            <div className="border-b border-border px-3 py-3">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Appearance</p>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted/50 p-1">
                {themeOptions.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => void setThemePreference(value, { syncRemote: true })}
                    className={`flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs transition-colors ${
                      preference === value
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
