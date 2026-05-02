"use client";

import { FormEvent, useEffect, useState } from "react";
import { UserProfile } from "@clerk/nextjs";
import { useUser } from "@/hooks/use-user";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/api";
import { useThemePreference } from "@/components/theme/theme-provider";
import type { ThemePreference } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export default function DashboardSettingsPage() {
  const { user, isLoading, mutate } = useUser();
  const { success, error } = useToast();
  const { preference, syncStatus, setThemePreference, syncFromServerPreference } = useThemePreference();
  const [saving, setSaving] = useState(false);
  const [themeSaving, setThemeSaving] = useState(false);

  useEffect(() => {
    syncFromServerPreference(user?.theme_preference);
  }, [syncFromServerPreference, user?.theme_preference]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;

    const formData = new FormData(event.currentTarget);
    setSaving(true);
    try {
      await apiClient.patch("/v1/users/me", {
        full_name: formData.get("full_name"),
        studio_name: formData.get("studio_name"),
      });
      await mutate();
      success("Profile updated");
    } catch {
      error("Failed to save profile");
    } finally {
      setSaving(false);
    }
  }

  if (isLoading) {
    return <div className="h-48 animate-pulse rounded-xl bg-muted/40" />;
  }

  if (!user) {
    return (
      <Card className="border-amber-300/30 bg-amber-500/10 text-amber-100">
        <CardContent className="p-5 text-sm">Profile unavailable. Please refresh your session.</CardContent>
      </Card>
    );
  }

  async function handleThemeChange(next: ThemePreference) {
    if (next === preference || themeSaving) return;
    setThemeSaving(true);
    try {
      await setThemePreference(next, { syncRemote: true });
      await mutate();
      success("Theme preference updated");
    } catch {
      error("Failed to update theme preference. Reverted to your last saved setting.");
    } finally {
      setThemeSaving(false);
    }
  }

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">Update your profile and studio identity.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-card p-6">
        <div className="space-y-2">
          <Label htmlFor="full_name">Full name</Label>
          <Input id="full_name" name="full_name" defaultValue={user.full_name ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="studio_name">Studio name</Label>
          <Input id="studio_name" name="studio_name" defaultValue={user.studio_name ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label>Email</Label>
          <Input value={user.email ?? ""} disabled className="opacity-50" />
          <p className="text-xs text-muted-foreground">Email and sign-in methods are managed in Account Security below.</p>
        </div>
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
      </form>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Theme</h2>
            <p className="text-sm text-muted-foreground">
              Choose how Proofly appears. System follows your device&apos;s light/dark setting.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(["system", "dark", "light"] as ThemePreference[]).map((option) => (
              <Button
                key={option}
                type="button"
                variant={preference === option ? "default" : "secondary"}
                className="capitalize"
                disabled={themeSaving}
                onClick={() => void handleThemeChange(option)}
              >
                {option}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {themeSaving || syncStatus === "saving"
              ? "Saving theme preference..."
              : "Theme updates instantly and syncs with your account."}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Account security</h2>
            <p className="text-sm text-muted-foreground">
              Manage your password, sessions, and sign-in methods.
            </p>
          </div>
          <div className="overflow-hidden rounded-xl border border-border">
            <UserProfile routing="hash" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
