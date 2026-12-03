import React from "react";
import Link from "next/link";
import {
  parsePropertyFilters,
  serializePropertyFilters,
  type PropertyIntent,
  type PropertyType,
} from "@/lib/domain/formatters";
import { queryPublicProperties } from "@/lib/db/queries";
import { getCurrentSession } from "@/lib/auth/session";
import { PropertyCard } from "./PropertyCard";
import { PropertyCatalogFilterBar } from "./PropertyCatalogFilterBar";
import { BRAND } from "@/lib/constants/brand";

interface PropertyCatalogViewProps {
  basePath: string;
  eyebrow: string;
  heading: string;
  description: string;
  searchParams: Record<string, string | string[] | undefined>;
  lockIntent?: PropertyIntent;
  lockType?: PropertyType;
  typesIn?: string[];
}

export async function PropertyCatalogView({
  basePath,
  eyebrow,
  heading,
  description,
  searchParams,
  lockIntent,
  lockType,
  typesIn,
}: PropertyCatalogViewProps) {
  const parsed = parsePropertyFilters(searchParams);
  if (lockIntent) parsed.intent = lockIntent;
  if (lockType) parsed.type = lockType;

  const [result, session] = await Promise.all([
    queryPublicProperties(parsed, typesIn ? { typesIn } : undefined),
    getCurrentSession().catch(() => null),
  ]);

  const buildPageHref = (pageNum: number) => {
    const qs = serializePropertyFilters({ ...parsed, page: pageNum });
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#113222] sm:text-5xl">
            {heading}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#4D5C55] sm:text-base">
            {description}
          </p>
        </div>

        <div className="rounded-2xl border border-[#C69A51]/35 bg-[#EFECE3] px-4 py-2.5 text-xs text-[#17211D]">
          <span className="font-semibold text-[#113222]">Inventory Mode:</span>{" "}
          {result.isDemoFallback
            ? "Illustrative Demo Fallback"
            : "Database-backed · Demo items labeled openly"}
        </div>
      </div>

      <PropertyCatalogFilterBar
        basePath={basePath}
        initialFilters={parsed}
        lockIntent={lockIntent}
        lockType={lockType}
        hideTypeSelect={Boolean(typesIn)}
        isSignedIn={Boolean(session)}
      />

      <div className="mt-6 flex items-center justify-between text-xs font-medium text-[#4D5C55]">
        <span>
          Showing {result.items.length} of {result.total} matching properties
        </span>
        <span>
          Page {result.page} of {result.totalPages}
        </span>
      </div>

      {result.items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[#113222]/15 bg-white p-12 text-center">
          <h2 className="font-display text-2xl font-bold text-[#113222]">
            No Matching Properties Found
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#4D5C55]">
            {parsed.verifiedOnly
              ? "Currently our concept showcase contains Demo Listing / Illustrative entries rather than verified real-world listings. Clear the Verified filter to view demo inventory."
              : "Try broadening your city, price range, or area criteria."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={basePath}
              className="rounded-full bg-[#113222] px-5 py-2.5 text-sm font-semibold text-[#F7F5EF]"
            >
              Reset All Filters
            </Link>
            <Link
              href="/contact"
              className="rounded-full border border-[#113222]/20 px-5 py-2.5 text-sm font-semibold text-[#113222]"
            >
              Request Custom Search
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      )}

      {result.totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-10 flex items-center justify-center gap-2"
        >
          {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={buildPageHref(p)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                p === result.page
                  ? "bg-[#113222] text-[#F7F5EF]"
                  : "border border-[#113222]/15 bg-white text-[#113222] hover:bg-[#EFECE3]"
              }`}
            >
              {p}
            </Link>
          ))}
        </nav>
      )}

      <p className="mt-10 text-center text-xs text-[#4D5C55]">
        {BRAND.conceptNotice}
      </p>
    </div>
  );
}
