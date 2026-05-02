/**
 * Proofly API client — auto-injects Clerk Bearer token.
 * All backend calls MUST go through this client.
 * Never call the backend directly with fetch.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";
const TOKEN_SKEW_SECONDS = 30;
let cachedAccessToken: string | null = null;
let cachedAccessTokenExp = 0;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly requestId: string | null = null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function getAccessToken(): Promise<string | null> {
  const nowEpoch = Math.floor(Date.now() / 1000);
  if (cachedAccessToken && cachedAccessTokenExp > nowEpoch + TOKEN_SKEW_SECONDS) {
    return cachedAccessToken;
  }

  if (typeof window === "undefined") {
    return null;
  }

  const clerk = (window as Window & { Clerk?: { session?: { getToken: () => Promise<string | null> } } }).Clerk;

  if (!clerk?.session) return null; // Clerk not ready — do NOT cache, just skip

  const token = (await clerk.session.getToken()) ?? null;
  if (token) {
    cachedAccessToken = token;
    cachedAccessTokenExp = nowEpoch + 60;
  }
  return token;
}

async function request<T>(
  path: string,
  init?: RequestInit,
  skipAuth = false,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string>),
  };

  if (!skipAuth) {
    const token = await getAccessToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  const requestId = response.headers.get("X-Request-ID");

  if (!response.ok) {
    let code = "unknown_error";
    let message = `Request failed (${response.status})`;

    try {
      const body = await response.json();
      if (body?.error) {
        code = body.error.code ?? code;
        message = body.error.message ?? message;
      }
    } catch {
      // ignore JSON parse errors — use defaults above
    }

    // Global error side effects
    if (response.status === 401) {
      if (typeof window !== "undefined") {
        const clerk = (window as Window & {
          Clerk?: {
            session?: unknown;
            signOut: (opts?: { redirectUrl?: string }) => Promise<void>;
          };
        }).Clerk;
        // Only sign out if there is an active Clerk session.
        // If session is null, this was a race-condition 401, not a real auth failure.
        if (clerk?.session) {
          await clerk.signOut({ redirectUrl: "/login" });
          window.location.href = "/login";
        }
      }
    }

    throw new ApiError(response.status, code, message, requestId);
  }

  const json = await response.json();
  // Unwrap ApiResponse envelope and propagate domain-level errors even on HTTP 200.
  if (json && typeof json === "object" && "error" in json && json.error) {
    const code = (json.error as { code?: string }).code ?? "unknown_error";
    const message = (json.error as { message?: string }).message ?? "Request failed";
    const reqId = (json.error as { request_id?: string | null }).request_id ?? requestId;
    throw new ApiError(response.status, code, message, reqId);
  }
  if (json && typeof json === "object" && "data" in json) {
    return json.data as T;
  }
  return json as T;
}

export const apiClient = {
  get<T>(path: string, init?: Omit<RequestInit, "method">): Promise<T> {
    return request<T>(path, { ...init, method: "GET" });
  },
  post<T>(path: string, body?: unknown, init?: Omit<RequestInit, "method" | "body">): Promise<T> {
    return request<T>(path, { ...init, method: "POST", body: body !== undefined ? JSON.stringify(body) : undefined });
  },
  patch<T>(path: string, body?: unknown, init?: Omit<RequestInit, "method" | "body">): Promise<T> {
    return request<T>(path, { ...init, method: "PATCH", body: body !== undefined ? JSON.stringify(body) : undefined });
  },
  delete<T>(path: string, init?: Omit<RequestInit, "method">): Promise<T> {
    return request<T>(path, { ...init, method: "DELETE" });
  },
  /** For public endpoints that don't need auth (e.g., client gallery). */
  public: {
    get<T>(path: string, init?: Omit<RequestInit, "method">): Promise<T> {
      return request<T>(path, { ...init, method: "GET" }, true);
    },
    post<T>(path: string, body?: unknown): Promise<T> {
      return request<T>(path, { method: "POST", body: body !== undefined ? JSON.stringify(body) : undefined }, true);
    },
  },
};

// ── Admin namespace ────────────────────────────────────────────────────────────
import type {
  AuditLogView,
  OrgAdminDetail,
  OrgAdminView,
  PaginatedList,
  PlatformStats,
  UserAdminDetail,
  UserAdminView,
} from "@/types";

export const adminClient = {
  getStats(): Promise<PlatformStats> {
    return request<PlatformStats>("/admin/v1/stats", { method: "GET" });
  },
  listUsers(p?: { search?: string; page?: number; page_size?: number }): Promise<PaginatedList<UserAdminView>> {
    const q = new URLSearchParams();
    if (p?.search) q.set("search", p.search);
    if (p?.page) q.set("page", String(p.page));
    if (p?.page_size) q.set("page_size", String(p.page_size));
    const qs = q.toString() ? `?${q.toString()}` : "";
    return request<PaginatedList<UserAdminView>>(`/admin/v1/users${qs}`, { method: "GET" });
  },
  getUser(id: string): Promise<UserAdminDetail> {
    return request<UserAdminDetail>(`/admin/v1/users/${id}`, { method: "GET" });
  },
  suspendUser(id: string): Promise<UserAdminView> {
    return request<UserAdminView>(`/admin/v1/users/${id}/suspend`, { method: "PATCH" });
  },
  reactivateUser(id: string): Promise<UserAdminView> {
    return request<UserAdminView>(`/admin/v1/users/${id}/reactivate`, { method: "PATCH" });
  },
  listOrgs(p?: { search?: string; page?: number; page_size?: number }): Promise<PaginatedList<OrgAdminView>> {
    const q = new URLSearchParams();
    if (p?.search) q.set("search", p.search);
    if (p?.page) q.set("page", String(p.page));
    if (p?.page_size) q.set("page_size", String(p.page_size));
    const qs = q.toString() ? `?${q.toString()}` : "";
    return request<PaginatedList<OrgAdminView>>(`/admin/v1/orgs${qs}`, { method: "GET" });
  },
  getOrg(id: string): Promise<OrgAdminDetail> {
    return request<OrgAdminDetail>(`/admin/v1/orgs/${id}`, { method: "GET" });
  },
  setOrgPlan(id: string, plan: string): Promise<OrgAdminView> {
    return request<OrgAdminView>(`/admin/v1/orgs/${id}/plan`, {
      method: "PATCH",
      body: JSON.stringify({ plan }),
    });
  },
  listAuditLogs(p?: {
    actor_id?: string;
    org_id?: string;
    action?: string;
    from?: string;
    to?: string;
    page?: number;
  }): Promise<PaginatedList<AuditLogView>> {
    const q = new URLSearchParams();
    if (p?.actor_id) q.set("actor_id", p.actor_id);
    if (p?.org_id) q.set("org_id", p.org_id);
    if (p?.action) q.set("action", p.action);
    if (p?.from) q.set("from", p.from);
    if (p?.to) q.set("to", p.to);
    if (p?.page) q.set("page", String(p.page));
    const qs = q.toString() ? `?${q.toString()}` : "";
    return request<PaginatedList<AuditLogView>>(`/admin/v1/audit-logs${qs}`, { method: "GET" });
  },
};

// Legacy compat — prefer apiClient going forward
export async function authedApi<T>(path: string, init?: RequestInit): Promise<T> {
  return request<T>(path, init);
}

export async function api<T>(path: string, init?: RequestInit & { accessToken?: string | null }): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.accessToken ? { Authorization: `Bearer ${init.accessToken}` } : {}),
    ...(init?.headers as Record<string, string>),
  };
  const { accessToken: _drop, ...rest } = init ?? {};
  const response = await fetch(`${API_BASE}${path}`, { ...rest, headers, cache: "no-store" });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}
