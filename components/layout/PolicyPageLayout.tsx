import React from "react";
import Link from "next/link";
import { BRAND } from "@/lib/constants/brand";

interface PolicyPageLayoutProps {
  eyebrow: string;
  title: string;
  updatedDate?: string;
  children: React.ReactNode;
}

export function PolicyPageLayout({
  eyebrow,
  title,
  updatedDate = "December 2026",
  children,
}: PolicyPageLayoutProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
        {eyebrow}
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-[#113222] sm:text-5xl">
        {title}
      </h1>
      <p className="mt-2 text-xs text-[#4D5C55]">
        Effective: {updatedDate} · {BRAND.name} (DigiFormation Concept Portfolio)
      </p>

      <div className="mt-8 space-y-6 rounded-3xl border border-[#113222]/12 bg-white p-6 text-sm leading-relaxed text-[#17211D]/90 sm:p-10 sm:text-base">
        {children}
      </div>

      <div className="mt-6 flex flex-wrap gap-4 text-xs font-semibold text-[#113222]">
        <Link href="/privacy" className="hover:underline">
          Privacy Policy
        </Link>
        <Link href="/terms" className="hover:underline">
          Terms of Use
        </Link>
        <Link href="/cookies" className="hover:underline">
          Cookie Policy
        </Link>
        <Link href="/accessibility" className="hover:underline">
          Accessibility
        </Link>
      </div>
    </div>
  );
}
