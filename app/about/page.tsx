import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/constants/brand";

export const metadata: Metadata = {
  title: "About Jageer Real Estate Concept",
  description:
    "Overview of the Jageer Real Estate portfolio concept designed and engineered by DigiFormation.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
        Portfolio Concept Overview
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-[#113222] sm:text-5xl">
        About Jageer Real Estate
      </h1>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#4D5C55]">
        Jageer Real Estate is a concept digital real-estate agency platform designed and developed by{" "}
        <a
          href={BRAND.contact.developerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#113222] underline"
        >
          DigiFormation
        </a>
        . It demonstrates how Pakistani residential, plot, and commercial brokerages can unify cinematic walkthrough storytelling, transparent PKR search filters, owner submission moderation, viewing scheduling, and mobile operations.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-[#113222]/15 bg-white shadow-sm">
          <img
            src="/media/jageer/stills/office-interior.jpg"
            alt="Illustrative Jageer Real Estate consultation interior"
            className="aspect-video w-full object-cover"
          />
          <div className="p-6">
            <h2 className="font-display text-2xl font-bold text-[#113222]">
              Truthful Representation
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4D5C55]">
              All office scenes, listings, prices in PKR, and advisor profiles presented in this portfolio mode are illustrative concepts unless explicitly confirmed by an operating agency. Physical office location remains <strong>Address to be confirmed</strong>.
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#113222]/15 bg-white shadow-sm">
          <img
            src="/media/jageer/stills/key-handover.jpg"
            alt="Illustrative Jageer Real Estate key handover consultation"
            className="aspect-video w-full object-cover"
          />
          <div className="p-6">
            <h2 className="font-display text-2xl font-bold text-[#113222]">
              Full-Stack &amp; Companion Android App
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4D5C55]">
              Built with Next.js App Router, PostgreSQL, role-based access control, CSV/XLSX/PDF reporting, and a matching Flutter Android application sharing the same API backend.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/properties"
          className="rounded-full bg-[#113222] px-6 py-3 text-sm font-semibold text-[#F7F5EF]"
        >
          Explore Concept Inventory
        </Link>
        <Link
          href="/contact"
          className="rounded-full border border-[#113222]/20 bg-white px-6 py-3 text-sm font-semibold text-[#113222]"
        >
          Contact DigiFormation
        </Link>
      </div>
    </div>
  );
}
