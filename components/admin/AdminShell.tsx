"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  MessageSquare,
  GitBranch,
  CalendarClock,
  Users,
  UserCheck,
  Film,
  FileSpreadsheet,
  Settings,
  ScrollText,
  LogOut,
} from "lucide-react";

interface AdminShellProps {
  userName: string;
  userRole: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/properties", label: "Properties", icon: Building2 },
  { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
  { href: "/admin/leads", label: "Lead Pipeline", icon: GitBranch },
  { href: "/admin/visits", label: "Viewings", icon: CalendarClock },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/agents", label: "Advisors", icon: UserCheck },
  { href: "/admin/media", label: "Media & Scenes", icon: Film },
  { href: "/admin/reports", label: "Reports & Export", icon: FileSpreadsheet },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
];

export function AdminShell({
  userName,
  userRole,
  title,
  subtitle,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-3xl bg-[#0B2822] p-6 text-[#F7F5EF] sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DFC186]">
            Jageer Operations · {userRole.replace("_", " ")}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-xs text-[#F7F5EF]/75">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
            Signed in: {userName}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C69A51] px-4 py-1.5 font-bold text-[#081C16]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin sections"
            className="flex flex-wrap gap-1.5 lg:flex-col"
          >
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "bg-[#113222] text-[#F7F5EF]"
                      : "border border-[#113222]/10 bg-white text-[#113222] hover:bg-[#EFECE3]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#C69A51]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0 lg:col-span-9">{children}</section>
      </div>
    </div>
  );
}
