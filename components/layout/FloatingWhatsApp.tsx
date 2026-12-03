"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { buildWhatsAppUrl } from "@/lib/constants/brand";

interface FloatingWhatsAppProps {
  listingTitle?: string;
  listingCode?: string;
  city?: string;
}

export function FloatingWhatsApp({
  listingTitle,
  listingCode,
  city,
}: FloatingWhatsAppProps) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const href = buildWhatsAppUrl({ listingTitle, listingCode, city });

  return (
    <div
      className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="floating-whatsapp"
        aria-label={
          listingTitle
            ? `Chat on WhatsApp about ${listingTitle}`
            : "Chat with Jageer Real Estate on WhatsApp"
        }
        className="focus-ring group flex items-center gap-2.5 rounded-full bg-[#1FAF54] px-3.5 py-3 text-white shadow-lg ring-2 ring-white/80 transition hover:scale-105 hover:bg-[#199446]"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className="h-6 w-6 fill-current"
        >
          <path d="M16.004 3.2C8.938 3.2 3.2 8.936 3.2 16c0 2.257.59 4.46 1.71 6.404L3.08 29.08l6.85-1.796A12.74 12.74 0 0 0 16.004 28.8C23.068 28.8 28.8 23.064 28.8 16S23.068 3.2 16.004 3.2Zm0 23.44a10.6 10.6 0 0 1-5.405-1.48l-.388-.23-4.066 1.066 1.086-3.964-.253-.407A10.58 10.58 0 0 1 5.36 16c0-5.87 4.776-10.64 10.644-10.64 5.866 0 10.64 4.77 10.64 10.64 0 5.868-4.774 10.64-10.64 10.64Zm5.837-7.968c-.32-.16-1.893-.934-2.186-1.04-.294-.107-.507-.16-.72.16-.214.32-.827 1.04-1.014 1.254-.187.213-.374.24-.694.08-.32-.16-1.35-.498-2.572-1.588-.95-.847-1.592-1.894-1.778-2.214-.187-.32-.02-.493.14-.652.144-.144.32-.374.48-.56.16-.187.214-.32.32-.534.107-.213.054-.4-.027-.56-.08-.16-.72-1.734-.987-2.374-.26-.624-.524-.54-.72-.55l-.614-.01c-.213 0-.56.08-.853.4-.294.32-1.12 1.094-1.12 2.667 0 1.574 1.147 3.094 1.307 3.307.16.214 2.257 3.446 5.468 4.832.764.33 1.36.526 1.825.674.767.244 1.464.21 2.016.127.615-.092 1.893-.774 2.16-1.52.266-.747.266-1.387.186-1.52-.08-.134-.293-.214-.613-.374Z" />
        </svg>
        <span className="hidden text-xs font-semibold tracking-wide sm:inline">
          WhatsApp
        </span>
      </a>
    </div>
  );
}
