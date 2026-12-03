"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X, BookmarkPlus, Check } from "lucide-react";
import {
  serializePropertyFilters,
  type PropertyFilterParams,
  type PropertyIntent,
  type PropertyType,
  type AreaUnit,
} from "@/lib/domain/formatters";

interface PropertyCatalogFilterBarProps {
  basePath: string;
  initialFilters: PropertyFilterParams;
  lockIntent?: PropertyIntent;
  lockType?: PropertyType;
  hideTypeSelect?: boolean;
  isSignedIn?: boolean;
}

export function PropertyCatalogFilterBar({
  basePath,
  initialFilters,
  lockIntent,
  lockType,
  hideTypeSelect,
  isSignedIn,
}: PropertyCatalogFilterBarProps) {
  const router = useRouter();
  const [q, setQ] = useState(initialFilters.q ?? "");
  const [city, setCity] = useState(initialFilters.city ?? "");
  const [locality, setLocality] = useState(initialFilters.locality ?? "");
  const [intent, setIntent] = useState<PropertyIntent | "">(
    lockIntent ?? initialFilters.intent ?? "",
  );
  const [type, setType] = useState<PropertyType | "">(
    lockType ?? initialFilters.type ?? "",
  );
  const [minPrice, setMinPrice] = useState(
    initialFilters.minPrice ? String(initialFilters.minPrice) : "",
  );
  const [maxPrice, setMaxPrice] = useState(
    initialFilters.maxPrice ? String(initialFilters.maxPrice) : "",
  );
  const [bedrooms, setBedrooms] = useState(
    initialFilters.bedrooms ? String(initialFilters.bedrooms) : "",
  );
  const [bathrooms, setBathrooms] = useState(
    initialFilters.bathrooms ? String(initialFilters.bathrooms) : "",
  );
  const [minArea, setMinArea] = useState(
    initialFilters.minArea ? String(initialFilters.minArea) : "",
  );
  const [areaUnit, setAreaUnit] = useState<AreaUnit | "">(
    initialFilters.areaUnit ?? "",
  );
  const [verifiedOnly, setVerifiedOnly] = useState(
    Boolean(initialFilters.verifiedOnly),
  );
  const [sort, setSort] = useState<NonNullable<PropertyFilterParams["sort"]>>(
    initialFilters.sort ?? "newest",
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState("");

  const buildFilterObject = (): PropertyFilterParams => ({
    q: q.trim() || undefined,
    city: city || undefined,
    locality: locality.trim() || undefined,
    intent: lockIntent ?? (intent || undefined),
    type: lockType ?? (type || undefined),
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    bedrooms: bedrooms ? Number(bedrooms) : undefined,
    bathrooms: bathrooms ? Number(bathrooms) : undefined,
    minArea: minArea ? Number(minArea) : undefined,
    areaUnit: areaUnit || undefined,
    verifiedOnly,
    sort,
    page: 1,
  });

  const applyFilters = (e?: React.FormEvent) => {
    e?.preventDefault();
    const qs = serializePropertyFilters(buildFilterObject());
    router.push(qs ? `${basePath}?${qs}` : basePath);
  };

  const handleSaveSearch = async () => {
    if (!isSignedIn) {
      router.push("/login?next=" + encodeURIComponent(basePath));
      return;
    }
    const qs = serializePropertyFilters(buildFilterObject());
    const label = [
      city || "Pakistan",
      lockIntent || intent || "Buy & Rent",
      lockType || type || "All Types",
    ].join(" · ");
    try {
      const res = await fetch("/api/account/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "search",
          label,
          queryString: `${basePath}${qs ? `?${qs}` : ""}`,
        }),
      });
      if (res.ok) {
        setSaveFeedback("Saved to your searches");
        setTimeout(() => setSaveFeedback(""), 3000);
      }
    } catch {
      // ignore transient error
    }
  };

  return (
    <form
      onSubmit={applyFilters}
      className="rounded-3xl border border-[#113222]/15 bg-white p-4 shadow-sm sm:p-5"
      aria-label="Filter Properties"
    >
      <div className="grid gap-3 md:grid-cols-12">
        <div className="md:col-span-4">
          <label htmlFor="filter-q" className="sr-only">
            Keyword or listing code
          </label>
          <div className="flex items-center rounded-xl border border-[#113222]/15 bg-[#F7F5EF]/60 px-3">
            <Search className="h-4 w-4 text-[#4D5C55]" />
            <input
              id="filter-q"
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Keyword, DHA, Bahria, JGR-1001..."
              className="w-full bg-transparent px-2.5 py-2.5 text-sm text-[#17211D] focus:outline-none"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="filter-city" className="sr-only">
            City
          </label>
          <select
            id="filter-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/15 bg-[#F7F5EF]/60 px-3 py-2.5 text-sm text-[#17211D]"
          >
            <option value="">All Cities</option>
            <option value="Lahore">Lahore</option>
            <option value="Islamabad">Islamabad</option>
            <option value="Rawalpindi">Rawalpindi</option>
            <option value="Karachi">Karachi</option>
            <option value="Multan">Multan</option>
          </select>
        </div>

        {!lockIntent && (
          <div className="md:col-span-2">
            <label htmlFor="filter-intent" className="sr-only">
              Buy or Rent
            </label>
            <select
              id="filter-intent"
              value={intent}
              onChange={(e) => setIntent(e.target.value as PropertyIntent | "")}
              className="w-full rounded-xl border border-[#113222]/15 bg-[#F7F5EF]/60 px-3 py-2.5 text-sm text-[#17211D]"
            >
              <option value="">Buy &amp; Rent</option>
              <option value="buy">For Sale (Buy)</option>
              <option value="rent">For Rent</option>
            </select>
          </div>
        )}

        {!lockType && !hideTypeSelect && (
          <div className="md:col-span-2">
            <label htmlFor="filter-type" className="sr-only">
              Property Type
            </label>
            <select
              id="filter-type"
              value={type}
              onChange={(e) => setType(e.target.value as PropertyType | "")}
              className="w-full rounded-xl border border-[#113222]/15 bg-[#F7F5EF]/60 px-3 py-2.5 text-sm text-[#17211D]"
            >
              <option value="">All Types</option>
              <option value="house">House</option>
              <option value="apartment">Apartment</option>
              <option value="plot">Plot</option>
              <option value="shop">Shop</option>
              <option value="office">Office</option>
              <option value="commercial">Commercial</option>
            </select>
          </div>
        )}

        <div className="flex items-center gap-2 md:col-span-2">
          <button
            type="submit"
            className="focus-ring flex-1 rounded-xl bg-[#113222] px-4 py-2.5 text-sm font-semibold text-[#F7F5EF] transition hover:bg-[#123F34]"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={() => setShowAdvanced((s) => !s)}
            aria-expanded={showAdvanced}
            aria-label="Toggle advanced filters"
            className="focus-ring rounded-xl border border-[#113222]/20 bg-[#F7F5EF] p-2.5 text-[#113222] hover:bg-[#EFECE3]"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showAdvanced && (
        <div className="mt-4 grid gap-3 border-t border-[#113222]/10 pt-4 sm:grid-cols-2 lg:grid-cols-6">
          <input
            type="text"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            placeholder="Sector / Phase / Society"
            aria-label="Locality"
            className="rounded-xl border border-[#113222]/15 px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min Price (PKR)"
            aria-label="Minimum Price PKR"
            className="rounded-xl border border-[#113222]/15 px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max Price (PKR)"
            aria-label="Maximum Price PKR"
            className="rounded-xl border border-[#113222]/15 px-3 py-2 text-sm"
          />
          <select
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
            aria-label="Minimum Bedrooms"
            className="rounded-xl border border-[#113222]/15 px-3 py-2 text-sm"
          >
            <option value="">Any Beds</option>
            <option value="2">2+ Beds</option>
            <option value="3">3+ Beds</option>
            <option value="4">4+ Beds</option>
            <option value="5">5+ Beds</option>
          </select>
          <select
            value={bathrooms}
            onChange={(e) => setBathrooms(e.target.value)}
            aria-label="Minimum Bathrooms"
            className="rounded-xl border border-[#113222]/15 px-3 py-2 text-sm"
          >
            <option value="">Any Baths</option>
            <option value="2">2+ Baths</option>
            <option value="3">3+ Baths</option>
            <option value="4">4+ Baths</option>
          </select>
          <div className="flex gap-1.5">
            <input
              type="number"
              min={0}
              value={minArea}
              onChange={(e) => setMinArea(e.target.value)}
              placeholder="Min Area"
              aria-label="Minimum Area"
              className="w-1/2 rounded-xl border border-[#113222]/15 px-2.5 py-2 text-sm"
            />
            <select
              value={areaUnit}
              onChange={(e) => setAreaUnit(e.target.value as AreaUnit | "")}
              aria-label="Area Unit"
              className="w-1/2 rounded-xl border border-[#113222]/15 px-2 py-2 text-sm"
            >
              <option value="">Unit</option>
              <option value="marla">Marla</option>
              <option value="kanal">Kanal</option>
              <option value="sqft">sq ft</option>
            </select>
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#113222]/10 pt-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[#17211D]">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 rounded border-[#113222]/30 accent-[#113222]"
            />
            <span>Verified listings only</span>
          </label>

          <Link
            href={basePath}
            onClick={() => {
              setQ("");
              setCity("");
              setLocality("");
              if (!lockIntent) setIntent("");
              if (!lockType) setType("");
              setMinPrice("");
              setMaxPrice("");
              setBedrooms("");
              setBathrooms("");
              setMinArea("");
              setAreaUnit("");
              setVerifiedOnly(false);
              setSort("newest");
            }}
            className="inline-flex items-center gap-1 font-semibold text-[#85652D] hover:text-[#113222]"
          >
            <X className="h-3.5 w-3.5" />
            <span>Clear All</span>
          </Link>

          <button
            type="button"
            onClick={handleSaveSearch}
            className="inline-flex items-center gap-1.5 font-semibold text-[#113222] hover:text-[#85652D]"
          >
            {saveFeedback ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                <span>{saveFeedback}</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="h-3.5 w-3.5" />
                <span>Save Search</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-[#4D5C55]">
            Sort:
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => {
              const nextSort = e.target.value as NonNullable<
                PropertyFilterParams["sort"]
              >;
              setSort(nextSort);
              const qs = serializePropertyFilters({
                ...buildFilterObject(),
                sort: nextSort,
              });
              router.push(qs ? `${basePath}?${qs}` : basePath);
            }}
            className="rounded-lg border border-[#113222]/15 bg-[#F7F5EF] px-2.5 py-1.5 font-medium text-[#113222]"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="size_desc">Largest Area First</option>
          </select>
        </div>
      </div>
    </form>
  );
}
