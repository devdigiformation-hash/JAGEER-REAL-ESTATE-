"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, User, ShieldCheck, ArrowUpRight } from "lucide-react";
import { BRAND } from "@/lib/constants/brand";

interface SiteHeaderProps {
  user?: {
    id: string;
    name: string;
    role: string;
  } | null;
}

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/buy", label: "Buy" },
  { href: "/rent", label: "Rent" },
  { href: "/commercial", label: "Commercial" },
  { href: "/plots", label: "Plots" },
  { href: "/sell-with-us", label: "Sell" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ user }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isStaff =
    user?.role === "super_admin" ||
    user?.role === "agency_admin" ||
    user?.role === "agent";

  return (
    <header
      className="fixed left-0 right-0 top-0 z-40 h-[72px] w-full border-b border-[#113222]/10 bg-[#F7F5EF]/95 backdrop-blur-md"
      data-testid="site-header"
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="focus-ring flex shrink-0 items-center gap-3 rounded-lg py-1"
          aria-label="Jageer Real Estate Home"
          onClick={() => setMobileOpen(false)}
        >
          <img
            src={BRAND.logos.mark}
            alt="Jageer Real Estate"
            width={64}
            height={44}
            className="h-10 w-auto object-contain sm:h-11"
          />
          <span className="sr-only">Jageer Real Estate</span>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`focus-ring rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#113222]/10 text-[#113222] font-semibold"
                    : "text-[#17211D]/80 hover:bg-[#113222]/5 hover:text-[#113222]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <Link
                href="/account"
                className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-[#113222]/15 bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#113222] transition hover:border-[#113222]/30"
              >
                <User className="h-3.5 w-3.5 text-[#A6854C]" />
                <span>Account</span>
              </Link>
              {isStaff && (
                <Link
                  href="/admin"
                  className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-[#C69A51]/40 bg-[#C69A51]/15 px-3.5 py-2 text-xs font-semibold text-[#113222] transition hover:bg-[#C69A51]/25"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#85652D]" />
                  <span>Admin</span>
                </Link>
              )}
            </>
          ) : (
            <Link
              href="/login"
              className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-[#113222]/15 px-3.5 py-2 text-xs font-semibold text-[#113222] transition hover:bg-[#113222]/5"
            >
              <User className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </Link>
          )}

          <Link
            href="/properties"
            className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-[#113222] px-4 py-2 text-xs font-semibold tracking-wide text-[#F7F5EF] shadow-sm transition hover:bg-[#123F34]"
          >
            <span>Explore Properties</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#DFC186]" />
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/properties"
            className="focus-ring rounded-full bg-[#113222] px-3 py-1.5 text-xs font-semibold text-[#F7F5EF]"
          >
            Explore
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#113222]/15 bg-white text-[#113222]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-b border-[#113222]/15 bg-[#F7F5EF] px-4 pb-6 pt-3 shadow-lg lg:hidden"
        >
          <nav aria-label="Mobile Navigation" className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-[#113222] text-[#F7F5EF]"
                      : "bg-white/80 text-[#17211D] border border-[#113222]/10"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#113222]/10 pt-4">
            <Link
              href="/properties"
              onClick={() => setMobileOpen(false)}
              className="flex-1 rounded-full bg-[#113222] px-4 py-2.5 text-center text-sm font-semibold text-[#F7F5EF]"
            >
              Explore Properties
            </Link>
            {user ? (
              <Link
                href={isStaff ? "/admin" : "/account"}
                onClick={() => setMobileOpen(false)}
                className="rounded-full border border-[#113222]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#113222]"
              >
                {isStaff ? "Admin Portal" : "My Account"}
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-full border border-[#113222]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#113222]"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
