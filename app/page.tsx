import React from "react";
import Link from "next/link";
import {
  Building2,
  Home,
  Landmark,
  MapPinned,
  ShieldCheck,
  CalendarCheck,
  FileCheck2,
  ArrowRight,
  Phone,
  MessageCircle,
  Play,
  ChevronDown,
} from "lucide-react";
import { CINEMATIC_SCENES } from "@/lib/media/scenes";
import { ScrollSequenceStage } from "@/components/cinematic/ScrollSequenceStage";
import { HeroSearchBar } from "@/components/properties/HeroSearchBar";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { queryPublicProperties, getSiteSettings } from "@/lib/db/queries";
import { BRAND, buildWhatsAppUrl } from "@/lib/constants/brand";

export const revalidate = 60;

const BENTO_CATEGORIES = [
  {
    title: "Family Houses",
    subtitle: "5 Marla to 2 Kanal Residences",
    href: "/properties?type=house",
    icon: Home,
    tone: "bg-[#113222] text-[#F7F5EF]",
    accent: "text-[#DFC186]",
    span: "md:col-span-2",
  },
  {
    title: "Residential Plots",
    subtitle: "Marla & Kanal Parcels",
    href: "/plots",
    icon: MapPinned,
    tone: "bg-white text-[#17211D] border border-[#113222]/12",
    accent: "text-[#85652D]",
    span: "",
  },
  {
    title: "Apartments",
    subtitle: "Urban Serviced Living",
    href: "/properties?type=apartment",
    icon: Building2,
    tone: "bg-white text-[#17211D] border border-[#113222]/12",
    accent: "text-[#85652D]",
    span: "",
  },
  {
    title: "Commercial & Offices",
    subtitle: "Showrooms, Plazas & Suites",
    href: "/commercial",
    icon: Landmark,
    tone: "bg-[#EFECE3] text-[#17211D] border border-[#113222]/15",
    accent: "text-[#113222]",
    span: "md:col-span-2",
  },
];

export default async function HomePage() {
  const [featuredRes, settings] = await Promise.all([
    queryPublicProperties({ page: 1, pageSize: 6 }),
    getSiteSettings(),
  ]);
  const heroScene = CINEMATIC_SCENES["scene-01-office"];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: BRAND.name,
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://jageer-real-estate.vercel.app",
    telephone: settings.phone,
    email: settings.email,
    description:
      "Concept real estate portfolio website by DigiFormation showcasing Pakistani property search, guided tours, and advisory workflows.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* CHAPTER 1 — OFFICE OVERVIEW HERO (CLEAN FULL VIDEO, ZERO OVERLAYS) */}
      <ScrollSequenceStage
        scene={heroScene}
        variant="hero"
        priorityFrames
      />

      {/* CHAPTER 1 ADVISORY CARD & SEARCH SELECTOR (BELOW FIRST HERO VIDEO) */}
      <section
        id="hero-advisory"
        aria-label="Jageer Real Estate Advisory and Property Selector"
        className="border-b border-[#C69A51]/20 bg-[#0B2822] pt-6 pb-12 text-[#F7F5EF] sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[20px] border border-[#C69A51]/25 bg-[#113222]/90 p-5 shadow-2xl sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#C69A51]/35 bg-[#071812]/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DFC186]">
                <Play className="h-3 w-3 fill-current" />
                {heroScene.chapter} · {heroScene.subtitle}
              </span>
              <span className="text-[11px] font-medium text-[#F7F5EF]/75">
                Concept Portfolio Showcase
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-[44px]">
              {heroScene.title}
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#F7F5EF]/85 sm:text-base">
              {heroScene.description}
            </p>

            <div className="mt-6">
              <HeroSearchBar />
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href="/buy"
                  className="rounded-full border border-[#F7F5EF]/20 bg-[#071812]/50 px-3.5 py-1 text-xs font-semibold text-[#F7F5EF] transition hover:bg-[#123F34]"
                >
                  Buy Property
                </Link>
                <Link
                  href="/rent"
                  className="rounded-full border border-[#F7F5EF]/20 bg-[#071812]/50 px-3.5 py-1 text-xs font-semibold text-[#F7F5EF] transition hover:bg-[#123F34]"
                >
                  Rent Property
                </Link>
                <Link
                  href="/sell-with-us"
                  className="rounded-full border border-[#C69A51]/45 bg-[#071812]/50 px-3.5 py-1 text-xs font-semibold text-[#DFC186] transition hover:bg-[#123F34]"
                >
                  Sell With Us
                </Link>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/properties"
                className="focus-ring inline-flex items-center gap-2 rounded-full bg-[#C69A51] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#081C16] shadow-md transition hover:bg-[#DFC186] sm:text-sm"
              >
                <span>Explore Properties</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/sell-with-us"
                className="focus-ring inline-flex items-center gap-2 rounded-full border border-[#F7F5EF]/30 bg-[#071812]/40 px-4 py-2.5 text-xs font-semibold text-[#F7F5EF] transition hover:bg-white/10 sm:text-sm"
              >
                <span>List Your Property</span>
              </Link>
              <a
                href="#category-bento"
                className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#DFC186] hover:underline"
              >
                <span>Scroll Tour</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* BENTO PROPERTY CATEGORIES */}
      <section
        id="category-bento"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
              Pakistani Market Segments
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#113222] sm:text-4xl">
              Curated Categories Across Major Cities
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#4D5C55]">
            {BRAND.conceptNotice}
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {BENTO_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.title}
                href={cat.href}
                className={`group flex flex-col justify-between rounded-3xl p-6 transition hover:-translate-y-0.5 hover:shadow-lg ${cat.tone} ${cat.span}`}
              >
                <div className="flex items-center justify-between">
                  <Icon className={`h-7 w-7 ${cat.accent}`} />
                  <ArrowRight className="h-4 w-4 opacity-50 transition group-hover:translate-x-1 group-hover:opacity-100" />
                </div>
                <div className="mt-8">
                  <h3 className="font-display text-2xl font-bold">{cat.title}</h3>
                  <p className="mt-1 text-xs opacity-80">{cat.subtitle}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED DEMO LISTINGS */}
      <section className="border-y border-[#113222]/10 bg-[#EFECE3]/60 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
                Illustrative Portfolio Inventory
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#113222] sm:text-4xl">
                Selected Properties in PKR
              </h2>
            </div>
            <Link
              href="/properties"
              className="inline-flex items-center gap-2 rounded-full bg-[#113222] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F7F5EF] transition hover:bg-[#123F34]"
            >
              <span>View Full Catalog ({featuredRes.total})</span>
              <ArrowRight className="h-4 w-4 text-[#DFC186]" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredRes.items.slice(0, 6).map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER 2 — GUIDED PROPERTY VIEWING */}
      <ScrollSequenceStage
        scene={CINEMATIC_SCENES["scene-02-viewing"]}
        variant="split-left"
        ctaLabel="Book Private Viewing"
        ctaHref="/book-visit"
        secondaryLabel="Browse Homes"
        secondaryHref="/buy"
      />

      {/* TRUST & WORKFLOW PILLARS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
            Transparent Client Journey
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#113222] sm:text-4xl">
            From Shortlist to Consultation Without Guesswork
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-[#113222]/12 bg-white p-7 shadow-sm">
            <ShieldCheck className="h-8 w-8 text-[#113222]" />
            <h3 className="mt-4 font-display text-2xl font-bold text-[#113222]">
              Honest Status Labeling
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4D5C55]">
              Listings display exact database moderation status — illustrative demo records are marked openly, and owner submissions require admin review before publishing.
            </p>
          </div>
          <div className="rounded-3xl border border-[#113222]/12 bg-white p-7 shadow-sm">
            <CalendarCheck className="h-8 w-8 text-[#113222]" />
            <h3 className="mt-4 font-display text-2xl font-bold text-[#113222]">
              Slot-Checked Site Tours
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4D5C55]">
              Request private viewings online or via WhatsApp with conflict guards preventing double-booked confirmed slots on the same property.
            </p>
          </div>
          <div className="rounded-3xl border border-[#113222]/12 bg-white p-7 shadow-sm">
            <FileCheck2 className="h-8 w-8 text-[#113222]" />
            <h3 className="mt-4 font-display text-2xl font-bold text-[#113222]">
              Trackable Pipeline
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4D5C55]">
              Customers track their own saved homes, enquiries, and scheduled tours in one account while agency staff manage leads and audit logs securely.
            </p>
          </div>
        </div>
      </section>

      {/* CHAPTER 3 — DEAL & KEY HANDOVER */}
      <ScrollSequenceStage
        scene={CINEMATIC_SCENES["scene-03-handover"]}
        variant="split-right"
        ctaLabel="Speak With Advisory"
        ctaHref="/contact"
        secondaryLabel="Meet Demo Advisors"
        secondaryHref="/agents"
      />

      {/* CLOSING ENQUIRY BANNER */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-[#113222] p-8 text-[#F7F5EF] shadow-xl sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DFC186]">
                DigiFormation Showcase · Pakistan Real Estate
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
                Ready to Discuss a Property or Commission This Platform?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#F7F5EF]/80 sm:text-base">
                Connect directly with our consultation desk by phone, WhatsApp, or enquiry form. Office street address remains{" "}
                <strong className="text-[#DFC186]">
                  {settings.officeAddress}
                </strong>{" "}
                until confirmed by the operator.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#1FAF54] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#199446]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Desk</span>
              </a>
              <a
                href={BRAND.contact.phoneHref}
                className="inline-flex items-center gap-2 rounded-full border border-[#C69A51]/50 bg-[#0B2822] px-5 py-3 text-sm font-semibold text-[#DFC186] hover:bg-[#123F34]"
              >
                <Phone className="h-4 w-4" />
                <span>{settings.phone}</span>
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#F7F5EF] px-5 py-3 text-sm font-semibold text-[#113222] hover:bg-white"
              >
                <span>Send Enquiry</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
