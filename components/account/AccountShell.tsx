"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, MessageSquare, Calendar, LayoutDashboard, LogOut } from "lucide-react";

interface AccountShellProps {
  userName: string;
  userEmail: string;
  userRole: string;
  children: React.ReactNode;
}

const LINKS = [
  { href: "/account", label: "Overview", icon: LayoutDashboard },
  { href: "/account/saved", label: "Saved Properties", icon: Heart },
  { href: "/account/enquiries", label: "My Enquiries", icon: MessageSquare },
  { href: "/account/visits", label: "My Viewings", icon: Calendar },
];

export function AccountShell({
  userName,
  userEmail,
  userRole,
  children,
}: AccountShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-3xl bg-[#113222] p-6 text-[#F7F5EF] sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DFC186]">
            Client Portal · {userRole}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Welcome, {userName}
          </h1>
          <p className="mt-1 text-xs text-[#F7F5EF]/75">{userEmail}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(userRole === "super_admin" ||
            userRole === "agency_admin" ||
            userRole === "agent") && (
            <Link
              href="/admin"
              className="rounded-full bg-[#C69A51] px-4 py-2 text-xs font-bold text-[#0B2822]"
            >
              Open Admin Console
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav aria-label="Account sections" className="flex flex-wrap gap-2 lg:flex-col">
            {LINKS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-[#113222] text-[#F7F5EF]"
                      : "border border-[#113222]/12 bg-white text-[#113222] hover:bg-[#EFECE3]"
                  }`}
                >
                  <Icon className="h-4 w-4 text-[#C69A51]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <section className="lg:col-span-9">{children}</section>
      </div>
    </div>
  );
}
