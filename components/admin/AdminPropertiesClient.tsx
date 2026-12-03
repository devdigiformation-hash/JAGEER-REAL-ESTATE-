"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, CheckCircle2, AlertCircle } from "lucide-react";
import { formatArea, formatPkr } from "@/lib/domain/formatters";
import type { PropertyRecord } from "@/lib/db/queries";

interface AdminPropertiesClientProps {
  initialProperties: PropertyRecord[];
  canModerate: boolean;
}

export function AdminPropertiesClient({
  initialProperties,
  canModerate,
}: AdminPropertiesClientProps) {
  const [items, setItems] = useState(initialProperties);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showCreate, setShowCreate] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  // Create form state
  const [title, setTitle] = useState("");
  const [propertyType, setPropertyType] = useState("house");
  const [intent, setIntent] = useState("buy");
  const [city, setCity] = useState("Lahore");
  const [locality, setLocality] = useState("");
  const [pricePkr, setPricePkr] = useState("");
  const [areaValue, setAreaValue] = useState("");
  const [areaUnit, setAreaUnit] = useState("marla");
  const [description, setDescription] = useState("");
  const [isDemo, setIsDemo] = useState(true);

  const visibleItems =
    statusFilter === "all"
      ? items
      : items.filter((p) => p.status === statusFilter);

  const updateStatus = async (id: string, nextStatus: string) => {
    setError("");
    setFeedback("");
    const res = await fetch(`/api/properties/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const json = (await res.json()) as { error?: string; property?: PropertyRecord };
    if (!res.ok) {
      setError(json.error || "Status update failed");
      return;
    }
    if (json.property) {
      setItems((prev) =>
        prev.map((p) => (p.id === id ? json.property! : p)),
      );
      setFeedback(`Updated ${json.property.listingCode} to ${nextStatus}`);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFeedback("");
    const res = await fetch("/api/properties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        propertyType,
        intent,
        status: canModerate ? "published" : "pending",
        city,
        locality,
        pricePkr: Number(pricePkr),
        rentalPeriod: intent === "rent" ? "monthly" : null,
        areaValue: Number(areaValue),
        areaUnit,
        description,
        isDemo,
        verificationStatus: isDemo ? "demo" : "unverified",
      }),
    });
    const json = (await res.json()) as { error?: string; property?: PropertyRecord };
    if (!res.ok) {
      setError(json.error || "Failed to create property");
      return;
    }
    if (json.property) {
      setItems((prev) => [json.property!, ...prev]);
      setShowCreate(false);
      setTitle("");
      setLocality("");
      setPricePkr("");
      setAreaValue("");
      setDescription("");
      setFeedback(`Created property ${json.property.listingCode}`);
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}
      {feedback && (
        <div role="status" className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["all", "pending", "published", "reserved", "sold", "rented", "archived"].map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                  statusFilter === st
                    ? "bg-[#113222] text-[#F7F5EF]"
                    : "border border-[#113222]/15 bg-white text-[#113222]"
                }`}
              >
                {st}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#113222] px-4 py-2 text-xs font-semibold text-[#F7F5EF]"
        >
          <Plus className="h-4 w-4 text-[#DFC186]" />
          <span>{showCreate ? "Close Form" : "Add Property"}</span>
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="grid gap-3 rounded-3xl border border-[#113222]/15 bg-white p-6 sm:grid-cols-2"
        >
          <input
            required
            minLength={5}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Property Title"
            className="rounded-xl border border-[#113222]/20 px-3 py-2 text-sm sm:col-span-2"
          />
          <select
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
            className="rounded-xl border border-[#113222]/20 px-3 py-2 text-sm"
          >
            <option value="buy">Buy</option>
            <option value="rent">Rent</option>
          </select>
          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className="rounded-xl border border-[#113222]/20 px-3 py-2 text-sm"
          >
            <option value="house">House</option>
            <option value="apartment">Apartment</option>
            <option value="plot">Plot</option>
            <option value="shop">Shop</option>
            <option value="office">Office</option>
            <option value="commercial">Commercial</option>
          </select>
          <input
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            className="rounded-xl border border-[#113222]/20 px-3 py-2 text-sm"
          />
          <input
            required
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            placeholder="Sector / Locality"
            className="rounded-xl border border-[#113222]/20 px-3 py-2 text-sm"
          />
          <input
            type="number"
            required
            min={1000}
            value={pricePkr}
            onChange={(e) => setPricePkr(e.target.value)}
            placeholder="Price in PKR"
            className="rounded-xl border border-[#113222]/20 px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="number"
              step="0.1"
              required
              min={0.5}
              value={areaValue}
              onChange={(e) => setAreaValue(e.target.value)}
              placeholder="Area"
              className="w-1/2 rounded-xl border border-[#113222]/20 px-3 py-2 text-sm"
            />
            <select
              value={areaUnit}
              onChange={(e) => setAreaUnit(e.target.value)}
              className="w-1/2 rounded-xl border border-[#113222]/20 px-3 py-2 text-sm"
            >
              <option value="marla">Marla</option>
              <option value="kanal">Kanal</option>
              <option value="sqft">sq ft</option>
            </select>
          </div>
          <textarea
            required
            minLength={15}
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Full listing description..."
            className="rounded-xl border border-[#113222]/20 px-3 py-2 text-sm sm:col-span-2"
          />
          <label className="flex items-center gap-2 text-xs font-medium text-[#17211D] sm:col-span-2">
            <input
              type="checkbox"
              checked={isDemo}
              onChange={(e) => setIsDemo(e.target.checked)}
            />
            <span>Mark as Demo Listing / Illustrative</span>
          </label>
          <button
            type="submit"
            className="rounded-full bg-[#113222] px-5 py-2.5 text-sm font-semibold text-[#F7F5EF] sm:col-span-2"
          >
            Save Listing
          </button>
        </form>
      )}

      <div className="space-y-3">
        {visibleItems.map((prop) => (
          <div
            key={prop.id}
            data-testid={`admin-property-${prop.listingCode}`}
            className="flex flex-col justify-between gap-4 rounded-3xl border border-[#113222]/12 bg-white p-5 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-[#85652D]">{prop.listingCode}</span>
                <span className="rounded-full bg-[#EFECE3] px-2.5 py-0.5 font-semibold uppercase text-[#113222]">
                  {prop.status}
                </span>
                <span className="text-[#4D5C55]">
                  {prop.isDemo ? "Demo" : "Owner/Verified"}
                </span>
              </div>
              <Link
                href={`/property/${prop.slug}`}
                className="block truncate font-display text-xl font-bold text-[#113222] hover:underline"
              >
                {prop.title}
              </Link>
              <p className="text-xs text-[#4D5C55]">
                {prop.locality}, {prop.city} · {formatArea(prop.areaValue, prop.areaUnit)} ·{" "}
                {formatPkr(prop.pricePkr, prop.rentalPeriod)}
              </p>
            </div>

            {canModerate && (
              <div className="flex flex-wrap gap-2">
                {prop.status !== "published" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(prop.id, "published")}
                    className="rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Approve &amp; Publish
                  </button>
                )}
                {prop.status === "published" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(prop.id, "reserved")}
                    className="rounded-full bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Mark Reserved
                  </button>
                )}
                {prop.status !== "archived" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(prop.id, "archived")}
                    className="rounded-full border border-[#113222]/20 px-3.5 py-1.5 text-xs font-semibold text-[#113222]"
                  >
                    Archive
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
