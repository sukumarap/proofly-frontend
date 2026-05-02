"use client";

import { useState } from "react";
import useSWR from "swr";
import { ArrowLeft, Copy } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiClient } from "@/lib/api";
import { deleteProject, formatProjectStatus, updateProject } from "@/lib/projects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DateTimePicker } from "@/components/ui/datetime-picker";
import { useHelperApp } from "@/hooks/use-helper-app";
import { useDashboardTelemetry } from "@/hooks/use-dashboard-telemetry";
import type { Project, Invite } from "@/types";

type ProjectDetailNavSection = "overview" | "uploads" | "links" | "selections" | "activity";

async function fetchProject(id: string): Promise<Project> {
  return apiClient.get<Project>(`/v1/projects/${id}`);
}

export default function ProjectDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { data: project, error, isLoading, mutate } = useSWR(`/v1/projects/${id}`, () => fetchProject(id));
  const { track } = useDashboardTelemetry();
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-muted" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-5xl mx-auto py-12">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-red-900 font-medium">This shoot could not be loaded. It may have been removed or your access changed.</p>
          <Button asChild variant="secondary" className="mt-4 rounded-xl">
            <Link href="/dashboard/projects">Back to shoots</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" asChild className="rounded-xl hover:bg-muted text-muted-foreground">
          <Link href="/dashboard/projects">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Shoots
          </Link>
        </Button>
      </div>

      <div id="overview" className="rounded-3xl border border-border/70 bg-gradient-to-br from-primary/10 via-card to-card p-8 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">{project.name}</h1>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary">
                {formatProjectStatus(project.status)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground font-medium">
              {project.client_name && <span>{project.client_name}</span>}
              {project.event_name && (
                <span className="flex items-center gap-1.5">
                   <div className="h-1 w-1 rounded-full bg-border" />
                   {project.event_name}
                </span>
              )}
              {project.event_at && (
                <span className="flex items-center gap-1.5">
                   <div className="h-1 w-1 rounded-full bg-border" />
                   {new Date(project.event_at).toLocaleDateString(undefined, { dateStyle: 'long' })}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              className="rounded-xl font-bold"
              onClick={() => {
                setShowEdit((prev) => !prev);
                track("project_edit_open", { project_id: project.id });
              }}
            >
              Edit shoot
            </Button>
            <Button
              variant="ghost"
              className="rounded-xl text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors"
              onClick={() => {
                setShowDelete((prev) => !prev);
                track("project_delete_open", { project_id: project.id });
              }}
            >
              Delete
            </Button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-8 border-t border-border pt-8 sm:grid-cols-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Photos</p>
            <p className="mt-1 text-2xl font-bold">{project.photo_count}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Created</p>
            <p className="mt-1 text-sm font-medium">{new Date(project.created_at).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      <ProjectDetailSubnav />

      {showEdit && (
        <ProjectEditPanel
          project={project}
          isSaving={isSaving}
          onSave={async (payload) => {
            setIsSaving(true);
            track("project_edit_submit", { project_id: project.id });
            try {
              await updateProject(project.id, payload);
              await mutate();
              track("project_edit_success", { project_id: project.id });
              toast.success("Shoot updated");
              setShowEdit(false);
            } catch {
              track("project_edit_error", { project_id: project.id });
              toast.error("Failed to update shoot");
            } finally {
              setIsSaving(false);
            }
          }}
        />
      )}

      {showDelete && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8">
          <h3 className="text-xl font-bold text-red-900">Delete this shoot</h3>
          <p className="mt-2 text-sm text-red-800/80">
            This permanently removes shoot data. Type <span className="font-bold text-red-950 underline decoration-red-500/30 underline-offset-4">{project.name}</span> to confirm.
          </p>
          <Input className="mt-4 max-w-sm rounded-xl border-red-200 focus:ring-red-500/20" value={deleteConfirm} onChange={(event) => setDeleteConfirm(event.target.value)} />
          <div className="mt-6 flex gap-3">
            <Button
              variant="secondary"
              className="rounded-xl bg-red-600 text-white hover:bg-red-700 border-none shadow-md"
              disabled={deleteConfirm !== project.name || isDeleting}
              onClick={async () => {
                setIsDeleting(true);
                track("project_delete_confirm", { project_id: project.id });
                try {
                  await deleteProject(project.id);
                  track("project_delete_success", { project_id: project.id });
                  toast.success("Shoot deleted");
                  router.push("/dashboard/projects");
                } catch {
                  track("project_delete_error", { project_id: project.id });
                  toast.error("Failed to delete shoot");
                } finally {
                  setIsDeleting(false);
                }
              }}
            >
              {isDeleting ? "Deleting..." : "Delete permanently"}
            </Button>
            <Button variant="ghost" className="rounded-xl" onClick={() => setShowDelete(false)} disabled={isDeleting}>Cancel</Button>
          </div>
        </div>
      )}

      <ProjectNextActions project={project} />

      <InviteList project={project} />
    </div>
  );
}

function ProjectDetailSubnav() {
  const links: Array<{ id: ProjectDetailNavSection; label: string; href: string }> = [
    { id: "overview", label: "Overview", href: "#overview" },
    { id: "uploads", label: "Upload Photos", href: "#upload-queue" },
    { id: "links", label: "Share Links", href: "#share-links" },
    { id: "selections", label: "Selections", href: "#selections" },
    { id: "activity", label: "Activity", href: "#activity" },
  ];

  return (
    <nav className="sticky top-3 z-10 rounded-xl border border-border/70 bg-card/95 p-2 backdrop-blur">
      <div className="flex flex-wrap gap-2">
        {links.map((link) => (
          <a
            key={link.id}
            href={link.href}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {link.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

function ProjectEditPanel({
  project,
  isSaving,
  onSave,
}: {
  project: Project;
  isSaving: boolean;
  onSave: (payload: {
    name: string;
    client_name: string;
    client_email: string;
    client_phone: string;
    event_name: string;
    event_at: string | null;
  }) => Promise<void>;
}) {
  const [name, setName] = useState(project.name);
  const [clientName, setClientName] = useState(project.client_name || "");
  const [clientEmail, setClientEmail] = useState(project.client_email || "");
  const [clientPhone, setClientPhone] = useState(project.client_phone || "");
  const [eventName, setEventName] = useState(project.event_name || "");
  const [eventAt, setEventAt] = useState(project.event_at || null);

  return (
    <div className="rounded-3xl border border-border bg-card p-8 shadow-soft">
      <h3 className="text-xl font-bold tracking-tight">Edit shoot</h3>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Shoot name</Label>
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Shoot name" className="rounded-xl h-11" />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Client name</Label>
          <Input value={clientName} onChange={(event) => setClientName(event.target.value)} placeholder="Client name" className="rounded-xl h-11" />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Event type</Label>
          <Input value={eventName} onChange={(event) => setEventName(event.target.value)} placeholder="Event name" className="rounded-xl h-11" />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Client email</Label>
          <Input value={clientEmail} onChange={(event) => setClientEmail(event.target.value)} placeholder="Client email" className="rounded-xl h-11" />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Client WhatsApp</Label>
          <Input value={clientPhone} onChange={(event) => setClientPhone(event.target.value)} placeholder="Client WhatsApp" className="rounded-xl h-11" />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Event date & time</Label>
          <DateTimePicker value={eventAt || ""} onChange={(value) => setEventAt(value)} />
        </div>
      </div>
      <div className="mt-8">
        <Button
          className="rounded-xl h-11 px-8 shadow-md"
          disabled={isSaving || !name.trim()}
          onClick={() =>
            onSave({
              name,
              client_name: clientName,
              client_email: clientEmail,
              client_phone: clientPhone,
              event_name: eventName,
              event_at: eventAt,
            })
          }
        >
          {isSaving ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </div>
  );
}

function ProjectNextActions({ project }: { project: Project }) {
  const { connect } = useHelperApp();
  const { track } = useDashboardTelemetry();

  const handleOpenHelper = async () => {
    try {
      await connect({ projectId: project.id, projectName: project.name });
      track("project_create_next_action_click", { project_id: project.id, action: "upload_with_helper" });
    } catch {
      toast.error("Please sign in again before opening Helper App.");
    }
  };

  return (
    <div id="upload-queue" className="rounded-3xl border border-border bg-card p-8 shadow-soft">
      <h2 className="text-xl font-bold tracking-tight">Next steps</h2>
      <p className="mt-1 text-sm text-muted-foreground font-medium">Move this shoot forward with photo uploads and client sharing.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Button onClick={handleOpenHelper} className="rounded-xl h-12 font-bold shadow-md">
           Upload with Helper App
        </Button>
        <Button asChild variant="secondary" className="rounded-xl h-12 font-bold" onClick={() => track("project_create_next_action_click", { project_id: project.id, action: "create_invite" })}>
          <Link href="#share-links">Create share link</Link>
        </Button>
      </div>

      {project.photo_count === 0 && (
        <div className="mt-6 rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-center gap-3">
           <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
           <p className="text-sm text-amber-900 font-medium">No photos yet. Start with a Helper upload to prepare the gallery.</p>
        </div>
      )}
    </div>
  );
}

function InviteList({ project }: { project: Project }) {
  const { data: invites, mutate } = useSWR(`/v1/projects/${project.id}/invites`, () =>
    apiClient.get<Invite[]>(`/v1/projects/${project.id}/invites`)
  );
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [creating, setCreating] = useState(false);
  const [createResult, setCreateResult] = useState<Invite | null>(null);
  const [form, setForm] = useState({
    label: "Client Access",
    max_uses: "",
    expires_days: "",
    client_email: project.client_email || "",
    send_email_now: !!project.client_email,
    enable_passcode: false,
    passcode: "",
    passcode_hint: "",
  });

  async function createInvite() {
    try {
      setCreating(true);
      const created = await apiClient.post<Invite>(`/v1/projects/${project.id}/invites`, {
        label: form.label || null,
        max_uses: form.max_uses ? Number(form.max_uses) : null,
        expires_days: form.expires_days ? Number(form.expires_days) : null,
        client_email: form.client_email || null,
        send_email_now: form.send_email_now,
        passcode: form.enable_passcode ? form.passcode : null,
        passcode_hint: form.enable_passcode ? (form.passcode_hint || null) : null,
      });
      setCreateResult(created);
      mutate();
      toast.success(form.send_email_now ? "Access created and email sent" : "Access created");
    } catch {
      toast.error("Failed to create share link");
    } finally {
      setCreating(false);
    }
  }

  const copyToClipboard = (token: string) => {
    const url = `${window.location.origin}/gallery/${token}`;
    navigator.clipboard.writeText(url);
    toast.success("Share link copied");
  };

  const resendInvite = async (inviteId: string) => {
    try {
      await apiClient.post(`/v1/projects/invites/${inviteId}/send-email`, {});
      await mutate();
      toast.success("Welcome email sent");
    } catch {
      toast.error("Failed to send email");
    }
  };

  const updateInvite = async (inviteId: string, payload: Record<string, unknown>) => {
    try {
      await apiClient.patch(`/v1/projects/invites/${inviteId}`, payload);
      await mutate();
      toast.success("Invite updated");
    } catch {
      toast.error("Failed to update invite");
    }
  };

  return (
    <div id="share-links" className="rounded-3xl border border-border bg-card p-8 shadow-soft">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">Client Sharing</h2>
          <p className="text-sm text-muted-foreground font-medium">Create secure links, send emails, and protect with gallery PINs.</p>
        </div>
      </div>
      
      <div className="flex gap-2 mb-6">
        {[
          { id: 1 as const, label: "1. Access" },
          { id: 2 as const, label: "2. Send to Client" },
          { id: 3 as const, label: "3. Privacy & PIN" },
        ].map((s) => (
          <button
            key={s.id}
            onClick={() => setStep(s.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              step === s.id ? "bg-primary text-white shadow-md" : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-muted/30 border border-border p-6">
        {step === 1 && (
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-1.5">
               <Label className="text-[10px] font-bold uppercase tracking-widest opacity-60">Label</Label>
               <Input value={form.label} onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))} placeholder="e.g. Primary Client" className="rounded-xl h-11" />
            </div>
            <div className="space-y-1.5">
               <Label className="text-[10px] font-bold uppercase tracking-widest opacity-60">Max uses</Label>
               <Input value={form.max_uses} onChange={(e) => setForm((p) => ({ ...p, max_uses: e.target.value }))} type="number" min={1} placeholder="Optional" className="rounded-xl h-11" />
            </div>
            <div className="space-y-1.5">
               <Label className="text-[10px] font-bold uppercase tracking-widest opacity-60">Expires in days</Label>
               <Input value={form.expires_days} onChange={(e) => setForm((p) => ({ ...p, expires_days: e.target.value }))} type="number" min={1} placeholder="Optional" className="rounded-xl h-11" />
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-1.5">
               <Label className="text-[10px] font-bold uppercase tracking-widest opacity-60">Client Email</Label>
               <Input value={form.client_email} onChange={(e) => setForm((p) => ({ ...p, client_email: e.target.value }))} placeholder="client@example.com" className="rounded-xl h-11" />
            </div>
            <label className="flex items-center gap-3 text-sm font-medium text-foreground cursor-pointer group">
              <input type="checkbox" checked={form.send_email_now} onChange={(e) => setForm((p) => ({ ...p, send_email_now: e.target.checked }))} className="h-4 w-4 rounded border-border text-primary focus:ring-primary/20" />
              Send welcome email now
            </label>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-6">
            <label className="flex items-center gap-3 text-sm font-medium text-foreground cursor-pointer">
              <input type="checkbox" checked={form.enable_passcode} onChange={(e) => setForm((p) => ({ ...p, enable_passcode: e.target.checked }))} className="h-4 w-4 rounded border-border text-primary focus:ring-primary/20" />
              Protect with Gallery PIN
            </label>
            {form.enable_passcode && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-1.5">
                   <Label className="text-[10px] font-bold uppercase tracking-widest opacity-60">Gallery PIN</Label>
                   <Input value={form.passcode} onChange={(e) => setForm((p) => ({ ...p, passcode: e.target.value }))} placeholder="4-8 characters" className="rounded-xl h-11" />
                </div>
                <div className="space-y-1.5">
                   <Label className="text-[10px] font-bold uppercase tracking-widest opacity-60">PIN Hint</Label>
                   <Input value={form.passcode_hint} onChange={(e) => setForm((p) => ({ ...p, passcode_hint: e.target.value }))} placeholder="Optional" className="rounded-xl h-11" />
                </div>
              </div>
            )}
          </div>
        )}
        <div className="mt-8 rounded-xl bg-card border border-border p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-2">What will happen</p>
          <div className="flex items-center gap-3 text-sm font-medium text-foreground/80">
             <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
             Gallery link ready
          </div>
          {form.send_email_now && (
            <div className="mt-1 flex items-center gap-3 text-sm font-medium text-foreground/80">
               <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
               Invitation email will be sent
            </div>
          )}
        </div>
        <div className="mt-8">
          <Button onClick={createInvite} className="rounded-xl h-11 px-8 shadow-md" disabled={creating || (form.send_email_now && !form.client_email)}>
            {creating ? "Creating..." : "Create share link"}
          </Button>
        </div>
      </div>

      {createResult && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
          <p className="font-bold text-emerald-900">{createResult.last_delivery_status === "sent" ? "Link created & email sent" : "Share link created"}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {createResult.token && (
              <Button size="sm" variant="outline" className="rounded-xl border-emerald-200 text-foreground shadow-sm dark:border-emerald-400/40" onClick={() => copyToClipboard(createResult.token as string)}>Copy share link</Button>
            )}
            <Button size="sm" variant="ghost" className="rounded-xl text-emerald-700 hover:bg-emerald-100/50" onClick={() => window.open(`${window.location.origin}/gallery/${createResult.token}`, "_blank")}>Test Gallery</Button>
            <Button size="sm" variant="ghost" className="rounded-xl text-emerald-700 hover:bg-emerald-100/50" onClick={() => resendInvite(createResult.id)}>Resend Email</Button>
          </div>
        </div>
      )}

      <div className="mt-12 space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60 px-1">Active Links</h3>
        {invites?.map((invite) => (
          <div key={invite.id} className="group rounded-2xl border border-border bg-card p-6 transition-all hover:shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                   <p className="font-bold text-foreground">{invite.label || "Client Access"}</p>
                   <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                     invite.last_delivery_status === "sent" ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"
                   }`}>
                     {invite.last_delivery_status === "sent" ? "Sent" : "Created"}
                   </span>
                </div>
                <p className="text-xs font-medium text-muted-foreground">
                  Created {new Date(invite.created_at).toLocaleDateString()}
                  {invite.sent_at && ` · Last sent ${new Date(invite.sent_at).toLocaleString()}`}
                  {invite.requires_passcode && " · PIN Protected"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {invite.token && (
                  <Button variant="outline" size="sm" className="rounded-xl h-9 font-bold" onClick={() => copyToClipboard(invite.token!)}>
                    <Copy className="mr-2 h-3.5 w-3.5" />
                    Copy
                  </Button>
                )}
                <Button size="sm" variant="ghost" className="rounded-xl h-9 text-muted-foreground hover:text-foreground hover:bg-muted" onClick={() => resendInvite(invite.id)}>Resend</Button>
                <Button size="sm" variant="ghost" className={`rounded-xl h-9 font-bold ${invite.is_active ? "text-red-500 hover:bg-red-50" : "text-primary hover:bg-primary/5"}`} onClick={() => updateInvite(invite.id, { is_active: !invite.is_active })}>
                  {invite.is_active ? "Deactivate" : "Activate"}
                </Button>
              </div>
            </div>
            {invite.last_delivery_status === "failed" && invite.last_delivery_error && (
              <p className="mt-3 text-xs font-medium text-red-500 bg-red-50 rounded-lg p-2">Delivery failed: {invite.last_delivery_error}</p>
            )}
          </div>
        ))}
        {invites?.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-sm font-medium text-muted-foreground">No gallery links created yet.</p>
          </div>
        )}
      </div>

      <div id="selections" className="mt-12 rounded-2xl border border-border/70 bg-muted/20 p-6">
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground/70">Selections</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-xs text-muted-foreground">Active links</p>
            <p className="text-xl font-semibold">{invites?.filter((invite) => invite.is_active).length ?? 0}</p>
          </div>
          <div className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-xs text-muted-foreground">Gallery visits</p>
            <p className="text-xl font-semibold">{invites?.reduce((sum, invite) => sum + invite.use_count, 0) ?? 0}</p>
          </div>
          <div className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-xs text-muted-foreground">PIN protected</p>
            <p className="text-xl font-semibold">{invites?.filter((invite) => invite.requires_passcode).length ?? 0}</p>
          </div>
        </div>
      </div>

      <div id="activity" className="mt-6 rounded-2xl border border-border/70 bg-muted/20 p-6">
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground/70">Activity</h3>
        {!invites || invites.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No activity yet. Share this shoot with a client to start tracking views.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {invites.slice(0, 5).map((invite) => (
              <div key={`activity-${invite.id}`} className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2">
                <div>
                  <p className="text-sm font-medium">{invite.label || "Client Access"}</p>
                  <p className="text-xs text-muted-foreground">
                    Created {new Date(invite.created_at).toLocaleDateString()} · {invite.use_count} visits
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">{invite.last_delivery_status || "not_sent"}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
