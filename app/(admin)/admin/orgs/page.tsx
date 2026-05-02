"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { adminClient } from "@/lib/api";
import type { OrgAdminView } from "@/types";

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

const PLAN_COLORS: Record<string, string> = {
  free: "bg-gray-800 text-gray-400",
  pro: "bg-indigo-900/50 text-indigo-300",
  enterprise: "bg-amber-900/50 text-amber-300",
};

export default function AdminOrgsPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<OrgAdminView[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const PAGE_SIZE = 20;

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    adminClient
      .listOrgs({ search: debouncedSearch || undefined, page, page_size: PAGE_SIZE })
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

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-white">Organizations</h1>
        <span className="text-sm text-gray-400">{total} total</span>
      </div>

      <input
        type="text"
        placeholder="Search by name or slug…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-sm rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500 focus:border-indigo-500 focus:outline-none"
      />

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="rounded-lg border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-900 text-gray-400">
            <tr>
              <th className="px-4 py-2 text-left font-medium">Name</th>
              <th className="px-4 py-2 text-left font-medium">Plan</th>
              <th className="px-4 py-2 text-left font-medium">Owner</th>
              <th className="px-4 py-2 text-left font-medium">Members</th>
              <th className="px-4 py-2 text-left font-medium">Projects</th>
              <th className="px-4 py-2 text-left font-medium">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {loading &&
              Array.from({ length: 5 }).map((_, i) => (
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
                  No organizations found
                </td>
              </tr>
            )}
            {!loading &&
              items.map((org) => (
                <tr key={org.id} className="bg-gray-950 hover:bg-gray-900 transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/admin/orgs/${org.id}`} className="hover:underline text-indigo-300">
                      {org.name}
                    </Link>
                    <p className="text-xs text-gray-500 font-mono">{org.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        PLAN_COLORS[org.plan] ?? "bg-gray-800 text-gray-400"
                      }`}
                    >
                      {org.plan}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">{org.owner_email ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-300">{org.member_count}</td>
                  <td className="px-4 py-3 text-gray-300">{org.project_count}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {new Date(org.created_at).toLocaleDateString()}
                  </td>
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
