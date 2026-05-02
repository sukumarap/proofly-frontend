"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { adminClient } from "@/lib/api";
import type { UserAdminView } from "@/types";

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function AdminUsersPage() {
  const { user } = useAuth();
  const adminRole = (user?.app_metadata as Record<string, unknown>)?.admin_role as string | undefined;
  const isSuperAdmin = adminRole === "superadmin";

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<UserAdminView[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const PAGE_SIZE = 20;

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    adminClient
      .listUsers({ search: debouncedSearch || undefined, page, page_size: PAGE_SIZE })
      .then((res) => {
        setItems(res.items);
        setTotal(res.total);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [debouncedSearch, page]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleSuspend(u: UserAdminView) {
    setActionLoading(u.id);
    try {
      if (u.is_suspended) {
        await adminClient.reactivateUser(u.id);
      } else {
        await adminClient.suspendUser(u.id);
      }
      load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-white">Users</h1>
        <span className="text-sm text-gray-400">{total} total</span>
      </div>

      <input
        type="text"
        placeholder="Search by email or name…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-sm rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500 focus:border-indigo-500 focus:outline-none"
      />

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="rounded-lg border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-900 text-gray-400">
            <tr>
              <th className="px-4 py-2 text-left font-medium">User</th>
              <th className="px-4 py-2 text-left font-medium">Org / Plan</th>
              <th className="px-4 py-2 text-left font-medium">Status</th>
              <th className="px-4 py-2 text-left font-medium">Joined</th>
              {isSuperAdmin && <th className="px-4 py-2 text-left font-medium">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {loading &&
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="bg-gray-950 animate-pulse">
                  {Array.from({ length: isSuperAdmin ? 5 : 4 }).map((__, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="h-3 rounded bg-gray-800 w-24" />
                    </td>
                  ))}
                </tr>
              ))}
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={isSuperAdmin ? 5 : 4} className="px-4 py-8 text-center text-gray-500">
                  No users found
                </td>
              </tr>
            )}
            {!loading &&
              items.map((u) => (
                <tr key={u.id} className="bg-gray-950 hover:bg-gray-900 transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/admin/users/${u.id}`} className="hover:underline text-indigo-300">
                      {u.full_name || "(no name)"}
                    </Link>
                    <p className="text-xs text-gray-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-300">
                    {u.org_name ?? "—"}
                    {u.org_plan && (
                      <span className="ml-1 rounded-full bg-gray-800 px-1.5 py-0.5 text-xs text-gray-400">
                        {u.org_plan}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        u.is_suspended
                          ? "bg-red-900/50 text-red-400"
                          : "bg-green-900/50 text-green-400"
                      }`}
                    >
                      {u.is_suspended ? "Suspended" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                  {isSuperAdmin && (
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleSuspend(u)}
                        disabled={actionLoading === u.id}
                        className={`text-xs font-medium transition-colors ${
                          u.is_suspended
                            ? "text-green-400 hover:text-green-300"
                            : "text-red-400 hover:text-red-300"
                        } disabled:opacity-50`}
                      >
                        {actionLoading === u.id
                          ? "…"
                          : u.is_suspended
                          ? "Reactivate"
                          : "Suspend"}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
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
