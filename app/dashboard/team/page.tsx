"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTeam } from "@/hooks/use-team";
import { useUser } from "@/hooks/use-user";
import { useToast } from "@/hooks/use-toast";
import { apiClient, ApiError } from "@/lib/api";
import type { OrgMember } from "@/types";

const ROLE_LABELS: Record<string, string> = {
  owner: "Owner",
  editor: "Editor",
  viewer: "Viewer",
};

const ROLE_BADGE_CLASSES: Record<string, string> = {
  owner: "bg-primary/10 text-primary",
  editor: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  viewer: "bg-muted text-muted-foreground",
};

function RoleBadge({ role }: { role: string }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROLE_BADGE_CLASSES[role] ?? "bg-muted text-muted-foreground"}`}>
      {ROLE_LABELS[role] ?? role}
    </span>
  );
}

function MemberRow({
  member,
  isCurrentUser,
  isOwner,
  onRoleChange,
  onRemove,
}: {
  member: OrgMember;
  isCurrentUser: boolean;
  isOwner: boolean;
  onRoleChange: (userId: string, role: "editor" | "viewer") => Promise<void>;
  onRemove: (userId: string) => Promise<void>;
}) {
  const [changing, setChanging] = useState(false);
  const [removing, setRemoving] = useState(false);
  const initials = (member.full_name || member.email).substring(0, 2).toUpperCase();

  const handleRoleChange = async (role: "editor" | "viewer") => {
    setChanging(true);
    try {
      await onRoleChange(member.user_id, role);
    } finally {
      setChanging(false);
    }
  };

  const handleRemove = async () => {
    if (!confirm(`Remove ${member.full_name || member.email} from the team?`)) return;
    setRemoving(true);
    try {
      await onRemove(member.user_id);
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-sm">
          {member.full_name || member.email}
          {isCurrentUser && <span className="ml-1.5 text-xs text-muted-foreground">(you)</span>}
        </p>
        <p className="truncate text-xs text-muted-foreground">{member.email}</p>
      </div>
      <div className="flex items-center gap-2">
        <RoleBadge role={member.role} />
        {isOwner && !isCurrentUser && member.role !== "owner" && (
          <>
            <select
              value={member.role}
              disabled={changing}
              onChange={(e) => handleRoleChange(e.target.value as "editor" | "viewer")}
              className="rounded-lg border border-border bg-background px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
            <Button
              size="sm"
              variant="ghost"
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={handleRemove}
              disabled={removing}
            >
              {removing ? "..." : "Remove"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default function DashboardTeamPage() {
  const { members, isLoading, error, mutate } = useTeam();
  const { user: profile } = useUser();
  const toast = useToast();

  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"editor" | "viewer">("editor");
  const [sending, setSending] = useState(false);

  const currentMember = members.find((m) => m.email === profile?.email);
  const isOwner = currentMember?.role === "owner";

  const handleRoleChange = async (userId: string, role: "editor" | "viewer") => {
    try {
      await apiClient.patch(`/v1/team/members/${userId}/role`, { role });
      await mutate();
      toast.success("Role updated");
    } catch (err: unknown) {
      toast.error(err instanceof ApiError ? err.message : "Failed to update role");
    }
  };

  const handleRemove = async (userId: string) => {
    try {
      await apiClient.delete(`/v1/team/members/${userId}`);
      await mutate();
      toast.success("Member removed");
    } catch (err: unknown) {
      toast.error(err instanceof ApiError ? err.message : "Failed to remove member");
    }
  };

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return;
    setSending(true);
    try {
      await apiClient.post("/v1/team/invites", { email: inviteEmail.trim(), role: inviteRole });
      toast.success(`Invite sent to ${inviteEmail.trim()}`);
      setInviteEmail("");
      setShowInvite(false);
      await mutate();
    } catch (err: unknown) {
      toast.error(err instanceof ApiError ? err.message : "Failed to send invite");
    } finally {
      setSending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Team</h1>
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-muted/40" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-amber-300/30 bg-amber-500/10">
        <CardContent className="p-5 text-sm text-amber-100">Team data is temporarily unavailable.</CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Workspace</p>
          <h1 className="text-3xl font-bold tracking-tight">Team</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage assistants, editors, and access permissions.</p>
        </div>
        {isOwner && (
          <Button onClick={() => setShowInvite((v) => !v)}>
            {showInvite ? "Cancel" : "Invite member"}
          </Button>
        )}
      </div>

      {showInvite && isOwner && (
        <Card className="border-primary/20 shadow-sm">
          <CardContent className="space-y-5 p-6">
            <h2 className="font-semibold text-base">Invite a team member</h2>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Email address</Label>
              <Input
                type="email"
                placeholder="colleague@studio.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="rounded-xl h-11"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Role</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setInviteRole("editor")}
                  className={`rounded-xl border p-3 text-left transition-colors ${inviteRole === "editor" ? "border-primary bg-primary/5" : "border-border"}`}
                >
                  <p className="font-semibold text-sm">Editor</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Can manage shoots, create gallery links, and send emails to clients</p>
                </button>
                <button
                  type="button"
                  onClick={() => setInviteRole("viewer")}
                  className={`rounded-xl border p-3 text-left transition-colors ${inviteRole === "viewer" ? "border-primary bg-primary/5" : "border-border"}`}
                >
                  <p className="font-semibold text-sm">Viewer</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Read-only access to shoots and gallery activity</p>
                </button>
              </div>
            </div>
            <Button onClick={handleInvite} disabled={sending || !inviteEmail.trim()} className="w-full h-11">
              {sending ? "Sending..." : "Send invitation"}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Members ({members.length})
        </h2>
        {members.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              No team members yet.
              {isOwner && (
                <Button variant="ghost" className="ml-1 p-0 h-auto underline underline-offset-2 text-foreground" onClick={() => setShowInvite(true)}>
                  Invite your first team member
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {members.map((member) => (
              <MemberRow
                key={member.user_id}
                member={member}
                isCurrentUser={member.email === profile?.email}
                isOwner={isOwner}
                onRoleChange={handleRoleChange}
                onRemove={handleRemove}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
