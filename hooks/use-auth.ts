"use client";

import { useCallback, useMemo } from "react";
import { useClerk, useUser } from "@clerk/nextjs";

type AuthUser = {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
  app_metadata?: Record<string, unknown>;
};

type AuthState = {
  user: AuthUser | null;
  session: null;
  loading: boolean;
};

export function useAuth(): AuthState & { signOut: () => Promise<void> } {
  const { isLoaded, user } = useUser();
  const { signOut } = useClerk();

  const mappedUser = useMemo<AuthUser | null>(() => {
    if (!user) return null;
    const email = user.primaryEmailAddress?.emailAddress ?? undefined;
    const publicMeta = (user.publicMetadata ?? {}) as Record<string, unknown>;
    const unsafeMeta = (user.unsafeMetadata ?? {}) as Record<string, unknown>;

    return {
      id: user.id,
      email,
      user_metadata: {
        full_name:
          (publicMeta.full_name as string | undefined) ??
          (unsafeMeta.full_name as string | undefined) ??
          user.fullName ??
          undefined,
      },
      app_metadata: {
        ...publicMeta,
        ...unsafeMeta,
      },
    };
  }, [user]);

  const handleSignOut = useCallback(async () => {
    await signOut({ redirectUrl: "/login" });
  }, [signOut]);

  return {
    user: mappedUser,
    session: null,
    loading: !isLoaded,
    signOut: handleSignOut,
  };
}
