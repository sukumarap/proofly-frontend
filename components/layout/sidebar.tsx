"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarClock,
  CreditCard,
  FileStack,
  FolderOpen,
  LayoutDashboard,
  LayoutTemplate,
  Link2,
  Settings,
  Users2,
  Upload,
  Users,
  Zap,
} from "lucide-react";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [{ href: "/dashboard", label: "Home", icon: LayoutDashboard }],
  },
  {
    label: "Workspace",
    items: [
      { href: "/dashboard/projects", label: "Shoots", icon: FolderOpen },
      { href: "/dashboard/clients", label: "Clients", icon: Users },
      { href: "/dashboard/uploads", label: "Upload Queue", icon: Upload },
      { href: "/dashboard/invites", label: "Share Links", icon: Link2 },
      { href: "/dashboard/calendar", label: "Calendar", icon: CalendarClock },
      { href: "/dashboard/deliveries", label: "Deliveries", icon: FileStack },
    ],
  },
  {
    label: "Business",
    items: [
      { href: "/dashboard/analytics", label: "Insights", icon: BarChart3 },
      { href: "/dashboard/billing", label: "Plan", icon: CreditCard },
      { href: "/dashboard/settings", label: "Settings", icon: Settings },
    ],
  },
  {
    label: "Studio Ops",
    items: [
      { href: "/dashboard/automations", label: "Automations", icon: Zap },
      { href: "/dashboard/team", label: "Team", icon: Users2 },
      { href: "/dashboard/templates", label: "Templates", icon: LayoutTemplate },
    ],
  },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === href;
  return pathname.startsWith(href);
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 flex-col border-r border-border bg-card">
      <div className="flex h-16 items-center px-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Image src="/logo.png" alt="Proofly" width={28} height={28} className="brightness-0 invert-0" />
          <span className="text-xl font-bold tracking-tight text-foreground">Proofly</span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-6">
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">{group.label}</p>
            <div className="space-y-0.5">
              {group.items.map(({ href, label, icon: Icon }) => {
                const active = isActive(pathname, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                      active
                        ? "bg-primary/10 text-primary shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className={active ? "h-4 w-4" : "h-4 w-4 opacity-70"} />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
