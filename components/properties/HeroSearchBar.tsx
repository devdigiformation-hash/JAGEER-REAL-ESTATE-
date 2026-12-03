"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function HeroSearchBar() {
  const router = useRouter();
  const [intent, setIntent] = useState<"buy" | "rent">("buy");
  const [city, setCity] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [keyword, setKeyword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("intent", intent);
    if (city) params.set("city", city);
    if (propertyType) params.set("type", propertyType);
    if (keyword.trim()) params.set("q", keyword.trim());
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-[#F7F5EF] p-2 text-[#17211D] shadow-lg sm:flex-row sm:items-center"
      role="search"
      aria-label="Search Jageer Real Estate Properties"
    >
      <div className="flex shrink-0 rounded-xl bg-[#EFECE3] p-1">
        {(["buy", "rent"] as const).map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setIntent(opt)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
              intent === opt
                ? "bg-[#113222] text-[#F7F5EF]"
                : "text-[#17211D]/70 hover:text-[#113222]"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      <input
        type="text"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="Sector, phase, or ref (e.g. DHA Phase 6)"
        aria-label="Search by locality or keyword"
        className="min-w-0 flex-1 rounded-xl bg-white px-3 py-2 text-sm text-[#17211D] placeholder:text-[#4D5C55] focus:outline-none"
      />

      <select
        value={city}
        onChange={(e) => setCity(e.target.value)}
        aria-label="Select City"
        className="rounded-xl bg-white px-3 py-2 text-sm text-[#17211D] focus:outline-none"
      >
        <option value="">All Cities</option>
        <option value="Lahore">Lahore</option>
        <option value="Islamabad">Islamabad</option>
        <option value="Rawalpindi">Rawalpindi</option>
        <option value="Karachi">Karachi</option>
        <option value="Multan">Multan</option>
      </select>

      <select
        value={propertyType}
        onChange={(e) => setPropertyType(e.target.value)}
        aria-label="Property Category"
        className="rounded-xl bg-white px-3 py-2 text-sm text-[#17211D] focus:outline-none"
      >
        <option value="">All Types</option>
        <option value="house">House</option>
        <option value="apartment">Apartment</option>
        <option value="plot">Plot</option>
        <option value="shop">Shop</option>
        <option value="office">Office</option>
        <option value="commercial">Commercial</option>
      </select>

      <button
        type="submit"
        className="focus-ring inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#113222] px-4 py-2 text-sm font-semibold text-[#F7F5EF] transition hover:bg-[#123F34]"
      >
        <Search className="h-4 w-4 text-[#DFC186]" />
        <span>Search</span>
      </button>
    </form>
  );
}
