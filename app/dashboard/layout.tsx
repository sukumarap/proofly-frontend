"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ClerkLoaded, ClerkLoading } from "@clerk/nextjs";

import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { useFtue } from "@/hooks/use-ftue";
import { useUser } from "@/hooks/use-user";
import { useThemePreference } from "@/components/theme/theme-provider";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, authLoading, ready } = useFtue();
  const { user: userProfile } = useUser();
  const { syncFromServerPreference } = useThemePreference();

  useEffect(() => {
    syncFromServerPreference(userProfile?.theme_preference);
  }, [syncFromServerPreference, userProfile?.theme_preference]);

  useEffect(() => {
    if (authLoading || !ready) return;
    if (!user) router.replace("/login");
  }, [authLoading, ready, router, user]);

  if (authLoading || !ready || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="rounded-xl border border-border bg-card px-6 py-5 text-center shadow-soft">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
          <p className="text-sm text-muted-foreground">{authLoading || !ready ? "Loading dashboard..." : "Redirecting to login..."}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ClerkLoading>
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="rounded-xl border border-border bg-card px-6 py-5 text-center shadow-soft">
            <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
            <p className="text-sm text-muted-foreground">Loading account...</p>
          </div>
        </div>
      </ClerkLoading>
      <ClerkLoaded>
        <div className="flex min-h-screen bg-background text-foreground">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar />
            <main className="flex-1 overflow-auto p-6">{children}</main>
          </div>
        </div>
      </ClerkLoaded>
    </>
  );
}
