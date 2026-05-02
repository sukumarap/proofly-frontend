"use client";

import { useEffect, useState } from "react";
import { adminClient } from "@/lib/api";
import type { AuditLogView, PlatformStats } from "@/types";

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900 p-5">
      <p className="text-sm text-gray-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [logs, setLogs] = useState<AuditLogView[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      adminClient.getStats(),
      adminClient.listAuditLogs({ page: 1 }),
    ])
      .then(([s, l]) => {
        setStats(s);
        setLogs(l.items.slice(0, 10));
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="p-6">
        <p className="text-red-400">Failed to load: {error}</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-semibold text-white">Overview</h1>

      {/* Stat cards */}
      {stats ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard label="Total Users" value={stats.total_users} />
          <StatCard label="Total Orgs" value={stats.total_orgs} />
          <StatCard label="Total Projects" value={stats.total_projects} />
          <StatCard label="Total Photos" value={stats.total_photos} />
          <StatCard label="Active Invites" value={stats.active_invites} />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 rounded-lg border border-gray-800 bg-gray-900 animate-pulse" />
          ))}
        </div>
      )}

      {/* Recent audit events */}
      <div>
        <h2 className="mb-3 text-sm font-medium text-gray-400">Recent Activity</h2>
        <div className="rounded-lg border border-gray-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-900 text-gray-400">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Action</th>
                <th className="px-4 py-2 text-left font-medium">Resource</th>
                <th className="px-4 py-2 text-left font-medium">Actor</th>
                <th className="px-4 py-2 text-left font-medium">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {logs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                    No recent activity
                  </td>
                </tr>
              )}
              {logs.map((log) => (
                <tr key={log.id} className="bg-gray-950 hover:bg-gray-900 transition-colors">
                  <td className="px-4 py-2 font-mono text-xs text-indigo-300">{log.action}</td>
                  <td className="px-4 py-2 text-gray-300">{log.resource_type}</td>
                  <td className="px-4 py-2 text-gray-400 font-mono text-xs truncate max-w-[120px]">
                    {log.actor_id ?? "—"}
                  </td>
                  <td className="px-4 py-2 text-gray-500 text-xs">
                    {new Date(log.created_at).toLocaleString()}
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
