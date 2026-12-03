"use client";

import React, { useState } from "react";
import { UploadCloud, CheckCircle2, AlertCircle } from "lucide-react";

export function OwnerSubmissionForm() {
  const [title, setTitle] = useState("");
  const [propertyType, setPropertyType] = useState("house");
  const [intent, setIntent] = useState("buy");
  const [city, setCity] = useState("Lahore");
  const [locality, setLocality] = useState("");
  const [pricePkr, setPricePkr] = useState("");
  const [areaValue, setAreaValue] = useState("");
  const [areaUnit, setAreaUnit] = useState("marla");
  const [bedrooms, setBedrooms] = useState("3");
  const [bathrooms, setBathrooms] = useState("3");
  const [description, setDescription] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [resultMsg, setResultMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setResultMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          propertyType,
          intent,
          city,
          locality,
          pricePkr: Number(pricePkr),
          rentalPeriod: intent === "rent" ? "monthly" : null,
          areaValue: Number(areaValue),
          areaUnit,
          bedrooms: Number(bedrooms || 0),
          bathrooms: Number(bathrooms || 0),
          description,
          ownerName,
          ownerPhone,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        message?: string;
        submission?: { listingCode: string; status: string };
      };
      if (!res.ok) {
        setError(json.error || "Failed to submit property");
      } else {
        setResultMsg(
          `${json.message} Reference: ${json.submission?.listingCode ?? ""} (Status: ${json.submission?.status ?? "pending"}).`,
        );
        setTitle("");
        setLocality("");
        setPricePkr("");
        setAreaValue("");
        setDescription("");
      }
    } catch {
      setError("Network error submitting listing.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-3xl border border-[#113222]/15 bg-white p-6 shadow-sm sm:p-8"
      data-testid="owner-submission-form"
    >
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {resultMsg && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{resultMsg}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="sub-title"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Property Headline *
          </label>
          <input
            id="sub-title"
            required
            minLength={5}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. 10 Marla Corner House in DHA Phase 5"
            className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="sub-intent"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Listing Purpose *
          </label>
          <select
            id="sub-intent"
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
          >
            <option value="buy">Sell Property</option>
            <option value="rent">Rent Out Property</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="sub-type"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Property Category *
          </label>
          <select
            id="sub-type"
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
          >
            <option value="house">House</option>
            <option value="apartment">Apartment</option>
            <option value="plot">Plot</option>
            <option value="shop">Shop</option>
            <option value="office">Office</option>
            <option value="commercial">Commercial</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="sub-city"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            City *
          </label>
          <select
            id="sub-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
          >
            <option value="Lahore">Lahore</option>
            <option value="Islamabad">Islamabad</option>
            <option value="Rawalpindi">Rawalpindi</option>
            <option value="Karachi">Karachi</option>
            <option value="Multan">Multan</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="sub-locality"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Sector / Society *
          </label>
          <input
            id="sub-locality"
            required
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            placeholder="e.g. Bahria Town Phase 4"
            className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="sub-price"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Asking Price in PKR *
          </label>
          <input
            id="sub-price"
            type="number"
            min={1000}
            required
            value={pricePkr}
            onChange={(e) => setPricePkr(e.target.value)}
            placeholder="e.g. 45000000"
            className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="sub-area"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
            >
              Area Size *
            </label>
            <input
              id="sub-area"
              type="number"
              step="0.1"
              min={0.5}
              required
              value={areaValue}
              onChange={(e) => setAreaValue(e.target.value)}
              placeholder="e.g. 10"
              className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="sub-unit"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
            >
              Unit *
            </label>
            <select
              id="sub-unit"
              value={areaUnit}
              onChange={(e) => setAreaUnit(e.target.value)}
              className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
            >
              <option value="marla">Marla</option>
              <option value="kanal">Kanal</option>
              <option value="sqft">sq ft</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="sub-beds"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Bedrooms
          </label>
          <input
            id="sub-beds"
            type="number"
            min={0}
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="sub-baths"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Bathrooms
          </label>
          <input
            id="sub-baths"
            type="number"
            min={0}
            value={bathrooms}
            onChange={(e) => setBathrooms(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="sub-desc"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Description &amp; Highlights *
          </label>
          <textarea
            id="sub-desc"
            required
            rows={4}
            minLength={20}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe layout, facing direction, utility connections, and possession status..."
            className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="sub-owner-name"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Owner / Representative Name *
          </label>
          <input
            id="sub-owner-name"
            required
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            placeholder="Full name (kept private during review)"
            className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="sub-owner-phone"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Contact Phone / WhatsApp *
          </label>
          <input
            id="sub-owner-phone"
            required
            value={ownerPhone}
            onChange={(e) => setOwnerPhone(e.target.value)}
            placeholder="03XX-XXXXXXX"
            className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <p className="rounded-xl bg-[#EFECE3] px-4 py-2.5 text-xs text-[#4D5C55]">
        Moderation policy: Owner submissions enter our <strong>pending</strong>{" "}
        queue and are never published publicly until reviewed by an authorized Jageer advisor.
      </p>

      <button
        type="submit"
        disabled={submitting}
        className="focus-ring inline-flex items-center gap-2 rounded-full bg-[#113222] px-6 py-3 text-sm font-semibold text-[#F7F5EF] transition hover:bg-[#123F34] disabled:opacity-60"
      >
        <UploadCloud className="h-4 w-4 text-[#DFC186]" />
        <span>{submitting ? "Submitting..." : "Submit Property for Review"}</span>
      </button>
    </form>
  );
}
