"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { apiClient, ApiError } from "@/lib/api";
import type { TeamInvitePreview } from "@/types";

type PageState = "loading" | "ready" | "accepting" | "error";

function JoinPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const token = searchParams.get("token") ?? "";

  const [preview, setPreview] = useState<TeamInvitePreview | null>(null);
  const [pageState, setPageState] = useState<PageState>("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setErrorMessage("Invalid invitation link.");
      setPageState("error");
      return;
    }

    apiClient.public
      .get<TeamInvitePreview>(`/v1/team/invites/${encodeURIComponent(token)}/preview`)
      .then((data) => {
        setPreview(data);
        setPageState("ready");
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 404) {
          setErrorMessage("This invitation link is invalid, expired, or has already been used.");
        } else {
          setErrorMessage("Could not load the invitation. Please try again.");
        }
        setPageState("error");
      });
  }, [token]);

  const handleAccept = async () => {
    setPageState("accepting");
    try {
      await apiClient.post("/v1/team/invites/accept", { token });
      router.push("/dashboard");
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Failed to accept the invitation. Please try again.";
      setErrorMessage(msg);
      setPageState("error");
    }
  };

  if (pageState === "loading" || authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
          <p className="text-sm text-muted-foreground">Loading invitation...</p>
        </div>
      </div>
    );
  }

  if (pageState === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardContent className="space-y-4 p-8 text-center">
            <h1 className="text-xl font-semibold text-destructive">Invitation Unavailable</h1>
            <p className="text-sm text-muted-foreground">{errorMessage}</p>
            <Button asChild variant="secondary">
              <Link href="/login">Go to login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardContent className="space-y-6 p-8">
          <div className="space-y-1 text-center">
            <h1 className="text-2xl font-bold">You&apos;re invited</h1>
            <p className="text-sm text-muted-foreground">
              <strong>{preview?.inviter_name}</strong> has invited you to join{" "}
              <strong>{preview?.org_name}</strong> on Proofly as a{" "}
              <span className="capitalize font-medium">{preview?.role}</span>.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Organisation</span>
              <span className="font-medium">{preview?.org_name}</span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-muted-foreground">Role</span>
              <span className="capitalize font-medium">{preview?.role}</span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-muted-foreground">Invited email</span>
              <span className="font-medium text-xs">{preview?.invited_email}</span>
            </div>
          </div>

          {!user ? (
            <div className="space-y-3">
              <p className="text-center text-sm text-muted-foreground">
                You need to be signed in to accept this invitation.
              </p>
              <Button asChild className="w-full">
                <Link href={`/login?redirectTo=/join?token=${encodeURIComponent(token)}`}>
                  Sign in to accept
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-center text-xs text-muted-foreground">
                Signed in as <strong>{user.email}</strong>
              </p>
              <Button
                className="w-full"
                onClick={handleAccept}
                disabled={pageState === "accepting"}
              >
                {pageState === "accepting" ? "Accepting..." : "Accept invitation"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function JoinPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="text-center">
            <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
            <p className="text-sm text-muted-foreground">Loading invitation...</p>
          </div>
        </div>
      }
    >
      <JoinPageInner />
    </Suspense>
  );
}
