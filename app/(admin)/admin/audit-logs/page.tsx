"use client";

import { useCallback, useEffect, useState } from "react";
import { adminClient } from "@/lib/api";
import type { AuditLogView } from "@/types";

const ACTION_OPTIONS = [
  "",
  "admin.user.suspend",
  "admin.user.reactivate",
  "admin.org.set_plan",
  "project.create",
  "project.update",
  "invite.create",
  "upload.complete",
];

export default function AdminAuditLogsPage() {
  const [items, setItems] = useState<AuditLogView[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [actorId, setActorId] = useState("");
  const [action, setAction] = useState("");
  const [fromDt, setFromDt] = useState("");
  const [toDt, setToDt] = useState("");

  const PAGE_SIZE = 50;

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    adminClient
      .listAuditLogs({
        actor_id: actorId || undefined,
        action: action || undefined,
        from: fromDt || undefined,
        to: toDt || undefined,
        page,
      })
      .then((res) => {
        setItems(res.items);
        setTotal(res.total);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [actorId, action, fromDt, toDt, page]);

  useEffect(() => {
    load();
  }, [load]);

  function applyFilters() {
    setPage(1);
    load();
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-white">Audit Logs</h1>
        <span className="text-sm text-gray-400">{total} entries</span>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-3 items-end">
        <div className="space-y-1">
          <label className="text-xs text-gray-500">Actor ID</label>
          <input
            type="text"
            placeholder="user uuid…"
            value={actorId}
            onChange={(e) => setActorId(e.target.value)}
            className="rounded-md border border-gray-700 bg-gray-900 px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:border-indigo-500 focus:outline-none w-48"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-gray-500">Action</label>
          <select
            value={action}
            onChange={(e) => setAction(e.target.value)}
            className="rounded-md border border-gray-700 bg-gray-900 px-3 py-1.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
          >
            {ACTION_OPTIONS.map((a) => (
              <option key={a} value={a}>
                {a || "All actions"}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs text-gray-500">From</label>
          <input
            type="date"
            value={fromDt}
            onChange={(e) => setFromDt(e.target.value)}
            className="rounded-md border border-gray-700 bg-gray-900 px-3 py-1.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-gray-500">To</label>
          <input
            type="date"
            value={toDt}
            onChange={(e) => setToDt(e.target.value)}
            className="rounded-md border border-gray-700 bg-gray-900 px-3 py-1.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <button
          onClick={applyFilters}
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
        >
          Apply
        </button>
        <button
          onClick={() => {
            setActorId("");
            setAction("");
            setFromDt("");
            setToDt("");
            setPage(1);
          }}
          className="rounded-md border border-gray-700 px-3 py-1.5 text-sm text-gray-400 hover:text-white transition-colors"
        >
          Clear
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="rounded-lg border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-900 text-gray-400">
            <tr>
              <th className="px-4 py-2 text-left font-medium">Time</th>
              <th className="px-4 py-2 text-left font-medium">Action</th>
              <th className="px-4 py-2 text-left font-medium">Resource</th>
              <th className="px-4 py-2 text-left font-medium">Resource ID</th>
              <th className="px-4 py-2 text-left font-medium">Actor</th>
              <th className="px-4 py-2 text-left font-medium">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {loading &&
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i} className="bg-gray-950 animate-pulse">
                  {Array.from({ length: 6 }).map((__, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="h-3 rounded bg-gray-800 w-20" />
                    </td>
                  ))}
                </tr>
              ))}
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No log entries found
                </td>
              </tr>
            )}
            {!loading &&
              items.map((log) => (
                <tr key={log.id} className="bg-gray-950 hover:bg-gray-900 transition-colors">
                  <td className="px-4 py-2 text-xs text-gray-500 whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-2 font-mono text-xs text-indigo-300">{log.action}</td>
                  <td className="px-4 py-2 text-gray-400">{log.resource_type}</td>
                  <td className="px-4 py-2 font-mono text-xs text-gray-500 truncate max-w-[120px]">
                    {log.resource_id ?? "—"}
                  </td>
                  <td className="px-4 py-2 font-mono text-xs text-gray-500 truncate max-w-[120px]">
                    {log.actor_id ?? "—"}
                  </td>
                  <td className="px-4 py-2 text-xs text-gray-500">{log.ip_address ?? "—"}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-400">
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => p - 1)}
          className="disabled:opacity-30 hover:text-white transition-colors"
        >
          ← Previous
        </button>
        <span>
          Page {page} of {Math.max(1, Math.ceil(total / PAGE_SIZE))}
        </span>
        <button
          disabled={page * PAGE_SIZE >= total}
          onClick={() => setPage((p) => p + 1)}
          className="disabled:opacity-30 hover:text-white transition-colors"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
