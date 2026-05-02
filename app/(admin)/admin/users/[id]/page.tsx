"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { adminClient } from "@/lib/api";
import type { AuditLogView, UserAdminDetail } from "@/types";

type Tab = "profile" | "org" | "projects" | "audit";

export default function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const adminRole = (user?.app_metadata as Record<string, unknown>)?.admin_role as string | undefined;
  const isSuperAdmin = adminRole === "superadmin";

  const [detail, setDetail] = useState<UserAdminDetail | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogView[]>([]);
  const [tab, setTab] = useState<Tab>("profile");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      adminClient.getUser(id),
      adminClient.listAuditLogs({ actor_id: id, page: 1 }),
    ])
      .then(([d, logs]) => {
        setDetail(d);
        setAuditLogs(logs.items.slice(0, 20));
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function toggleSuspend() {
    if (!detail) return;
    setActionLoading(true);
    try {
      if (detail.is_suspended) {
        await adminClient.reactivateUser(id);
        setDetail({ ...detail, is_suspended: false });
      } else {
        await adminClient.suspendUser(id);
        setDetail({ ...detail, is_suspended: true });
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="h-6 w-48 rounded bg-gray-800 animate-pulse" />
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="p-6">
        <p className="text-red-400">{error ?? "User not found"}</p>
      </div>
    );
  }

  const TABS: { key: Tab; label: string }[] = [
    { key: "profile", label: "Profile" },
    { key: "org", label: "Org" },
    { key: "projects", label: "Projects" },
    { key: "audit", label: "Audit Log" },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">{detail.full_name || detail.email}</h1>
          <p className="text-sm text-gray-400">{detail.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              detail.is_suspended
                ? "bg-red-900/50 text-red-400"
                : "bg-green-900/50 text-green-400"
            }`}
          >
            {detail.is_suspended ? "Suspended" : "Active"}
          </span>
          {isSuperAdmin && (
            <button
              onClick={toggleSuspend}
              disabled={actionLoading}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                detail.is_suspended
                  ? "bg-green-700 hover:bg-green-600 text-white"
                  : "bg-red-700 hover:bg-red-600 text-white"
              }`}
            >
              {actionLoading ? "…" : detail.is_suspended ? "Reactivate" : "Suspend"}
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === key
                ? "border-indigo-500 text-white"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "profile" && (
        <div className="space-y-3">
          <Field label="ID" value={detail.id} mono />
          <Field label="Email" value={detail.email} />
          <Field label="Full Name" value={detail.full_name || "—"} />
          <Field label="Studio Name" value={detail.studio_name || "—"} />
          <Field label="Joined" value={new Date(detail.created_at).toLocaleString()} />
        </div>
      )}

      {tab === "org" && (
        <div>
          {detail.org ? (
            <div className="space-y-3">
              <Field label="Org Name" value={detail.org.name} />
              <Field label="Slug" value={detail.org.slug} mono />
              <Field label="Plan" value={detail.org.plan} />
              <Field label="Members" value={String(detail.org.member_count)} />
              <Field label="Projects" value={String(detail.org.project_count)} />
              <Link href={`/admin/orgs/${detail.org.id}`} className="text-sm text-indigo-400 hover:underline">
                View org →
              </Link>
            </div>
          ) : (
            <p className="text-gray-500">No organization</p>
          )}
        </div>
      )}

      {tab === "projects" && (
        <div className="rounded-lg border border-gray-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-900 text-gray-400">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Name</th>
                <th className="px-4 py-2 text-left font-medium">Status</th>
                <th className="px-4 py-2 text-left font-medium">Photos</th>
                <th className="px-4 py-2 text-left font-medium">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {detail.recent_projects.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                    No projects
                  </td>
                </tr>
              )}
              {detail.recent_projects.map((p) => (
                <tr key={p.id} className="bg-gray-950">
                  <td className="px-4 py-2 text-gray-200">{p.name}</td>
                  <td className="px-4 py-2 text-gray-400">{p.status}</td>
                  <td className="px-4 py-2 text-gray-400">{p.photo_count}</td>
                  <td className="px-4 py-2 text-xs text-gray-500">
                    {new Date(p.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "audit" && (
        <AuditTable logs={auditLogs} />
      )}
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className={`text-sm text-gray-200 ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  );
}

function AuditTable({ logs }: { logs: AuditLogView[] }) {
  return (
    <div className="rounded-lg border border-gray-800 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-900 text-gray-400">
          <tr>
            <th className="px-4 py-2 text-left font-medium">Action</th>
            <th className="px-4 py-2 text-left font-medium">Resource</th>
            <th className="px-4 py-2 text-left font-medium">Time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800">
          {logs.length === 0 && (
            <tr>
              <td colSpan={3} className="px-4 py-6 text-center text-gray-500">
                No audit events
              </td>
            </tr>
          )}
          {logs.map((log) => (
            <tr key={log.id} className="bg-gray-950">
              <td className="px-4 py-2 font-mono text-xs text-indigo-300">{log.action}</td>
              <td className="px-4 py-2 text-gray-400">{log.resource_type}</td>
              <td className="px-4 py-2 text-xs text-gray-500">
                {new Date(log.created_at).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
