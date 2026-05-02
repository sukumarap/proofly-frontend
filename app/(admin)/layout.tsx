"use client";

import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import {
  BarChart3,
  Building2,
  FileText,
  LayoutDashboard,
  LogOut,
  Users,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/orgs", label: "Organizations", icon: Building2 },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: FileText },
];

function AdminSidebar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const adminRole = (user?.app_metadata as Record<string, unknown>)?.admin_role as string | undefined;

  return (
    <div className="flex h-screen w-56 flex-col bg-gray-900 border-r border-gray-800">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5 border-b border-gray-800">
        <BarChart3 className="h-5 w-5 text-indigo-400" />
        <span className="font-semibold text-white text-sm">Proofly Admin</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-indigo-600 text-white"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-gray-800 px-3 py-4 space-y-2">
        {adminRole && (
          <span className="inline-block rounded-full bg-indigo-900 px-2 py-0.5 text-xs font-medium text-indigo-300">
            {adminRole}
          </span>
        )}
        <p className="text-xs text-gray-500 truncate">{user?.email}</p>
        <button
          onClick={signOut}
          className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    const adminRole = (user.app_metadata as Record<string, unknown>)?.admin_role;
    if (!adminRole) {
      router.replace("/dashboard/projects");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-950">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-700 border-t-indigo-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-950 px-6 text-center">
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
          <p className="text-sm text-gray-300">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  const adminRole = (user.app_metadata as Record<string, unknown>)?.admin_role;
  if (!adminRole) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-950 px-6">
        <div className="max-w-md rounded-xl border border-amber-500/30 bg-amber-500/10 p-6 text-amber-100">
          <h1 className="text-lg font-semibold">No admin access</h1>
          <p className="mt-2 text-sm text-amber-200/80">Your account does not have admin permissions.</p>
          <Link href="/dashboard" className="mt-4 inline-flex text-sm underline">
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
