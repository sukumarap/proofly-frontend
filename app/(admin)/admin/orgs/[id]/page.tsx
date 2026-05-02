"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { adminClient } from "@/lib/api";
import type { OrgAdminDetail } from "@/types";

const PLANS = ["free", "pro", "enterprise"];

export default function AdminOrgDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const adminRole = (user?.app_metadata as Record<string, unknown>)?.admin_role as string | undefined;
  const isSuperAdmin = adminRole === "superadmin";

  const [detail, setDetail] = useState<OrgAdminDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingPlan, setSavingPlan] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    adminClient
      .getOrg(id)
      .then((d) => {
        setDetail(d);
        setSelectedPlan(d.plan);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function savePlan() {
    if (!detail || selectedPlan === detail.plan) return;
    setSavingPlan(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await adminClient.setOrgPlan(id, selectedPlan);
      setDetail({ ...detail, plan: updated.plan });
      setSuccess(`Plan updated to ${updated.plan}`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to update plan");
    } finally {
      setSavingPlan(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="h-6 w-48 rounded bg-gray-800 animate-pulse" />
      </div>
    );
  }

  if (error && !detail) {
    return (
      <div className="p-6">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  if (!detail) return null;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-white">{detail.name}</h1>
        <p className="text-sm font-mono text-gray-400">{detail.slug}</p>
      </div>

      {/* Plan override */}
      <div className="rounded-lg border border-gray-800 bg-gray-900 p-4 space-y-3">
        <h2 className="text-sm font-medium text-gray-300">Plan</h2>
        <div className="flex items-center gap-3">
          {isSuperAdmin ? (
            <>
              <select
                value={selectedPlan}
                onChange={(e) => setSelectedPlan(e.target.value)}
                className="rounded-md border border-gray-700 bg-gray-800 px-3 py-1.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                {PLANS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <button
                onClick={savePlan}
                disabled={savingPlan || selectedPlan === detail.plan}
                className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors"
              >
                {savingPlan ? "Saving…" : "Save"}
              </button>
            </>
          ) : (
            <span className="rounded-full bg-gray-800 px-2 py-0.5 text-xs text-gray-300">
              {detail.plan}
            </span>
          )}
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
        {success && <p className="text-xs text-green-400">{success}</p>}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Owner" value={detail.owner_email ?? "—"} />
        <Stat label="Members" value={String(detail.member_count)} />
        <Stat label="Projects" value={String(detail.project_count)} />
        <Stat label="Created" value={new Date(detail.created_at).toLocaleDateString()} />
      </div>

      {/* Members */}
      <div>
        <h2 className="mb-3 text-sm font-medium text-gray-400">Members</h2>
        <div className="rounded-lg border border-gray-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-900 text-gray-400">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Email</th>
                <th className="px-4 py-2 text-left font-medium">Role</th>
                <th className="px-4 py-2 text-left font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {detail.members.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-gray-500">
                    No members
                  </td>
                </tr>
              )}
              {detail.members.map((m) => (
                <tr key={m.user_id} className="bg-gray-950">
                  <td className="px-4 py-2 text-gray-200">{m.email}</td>
                  <td className="px-4 py-2 text-gray-400">{m.role}</td>
                  <td className="px-4 py-2 text-xs text-gray-500">
                    {new Date(m.joined_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900 p-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-0.5 text-sm text-white truncate">{value}</p>
    </div>
  );
}
