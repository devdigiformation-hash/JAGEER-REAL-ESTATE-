"use client";

import React, { useMemo, useState } from "react";
import { Calendar, CheckCircle2, AlertCircle } from "lucide-react";

interface PropertyOption {
  id: string;
  listingCode: string;
  title: string;
  city: string;
}

interface VisitBookingFormProps {
  properties: PropertyOption[];
  lockedPropertyId?: string;
  defaultName?: string;
  defaultEmail?: string;
}

export function VisitBookingForm({
  properties,
  lockedPropertyId,
  defaultName = "",
  defaultEmail = "",
}: VisitBookingFormProps) {
  const defaultDate = useMemo(() => {
    const d = new Date(Date.now() + 86400_000 * 2);
    return d.toISOString().slice(0, 10);
  }, []);

  const [propertyId, setPropertyId] = useState(
    lockedPropertyId || properties[0]?.id || "",
  );
  const [datePart, setDatePart] = useState(defaultDate);
  const [timeSlot, setTimeSlot] = useState("11:00");
  const [visitorName, setVisitorName] = useState(defaultName);
  const [visitorPhone, setVisitorPhone] = useState("");
  const [visitorEmail, setVisitorEmail] = useState(defaultEmail);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const scheduledAt = new Date(`${datePart}T${timeSlot}:00`).toISOString();
      const res = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          visitorName,
          visitorPhone,
          visitorEmail,
          scheduledAt,
          notes,
        }),
      });
      const json = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(json.error || "Unable to schedule viewing request");
      } else {
        setSuccess(
          json.message ||
            "Viewing request recorded. Note: final confirmation happens after advisor availability check.",
        );
        setNotes("");
      }
    } catch {
      setError("Network error while booking visit.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" data-testid="visit-booking-form">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {!lockedPropertyId && (
        <div>
          <label
            htmlFor="visit-property"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Select Property *
          </label>
          <select
            id="visit-property"
            required
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 bg-white px-3.5 py-2.5 text-sm"
          >
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                [{p.listingCode}] {p.title} — {p.city}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="visit-date"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Preferred Date *
          </label>
          <input
            id="visit-date"
            type="date"
            required
            min={new Date().toISOString().slice(0, 10)}
            value={datePart}
            onChange={(e) => setDatePart(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 bg-white px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="visit-slot"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Preferred Time Slot *
          </label>
          <select
            id="visit-slot"
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="10:00">10:00 AM</option>
            <option value="11:00">11:00 AM</option>
            <option value="12:00">12:00 PM</option>
            <option value="14:00">02:00 PM</option>
            <option value="15:00">03:00 PM</option>
            <option value="16:00">04:00 PM</option>
            <option value="17:00">05:00 PM</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="visit-name"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Visitor Name *
          </label>
          <input
            id="visit-name"
            required
            value={visitorName}
            onChange={(e) => setVisitorName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-xl border border-[#113222]/20 bg-white px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="visit-phone"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Mobile / WhatsApp *
          </label>
          <input
            id="visit-phone"
            required
            value={visitorPhone}
            onChange={(e) => setVisitorPhone(e.target.value)}
            placeholder="03XX-XXXXXXX"
            className="w-full rounded-xl border border-[#113222]/20 bg-white px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="visit-email"
          className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
        >
          Email Address *
        </label>
        <input
          id="visit-email"
          type="email"
          required
          value={visitorEmail}
          onChange={(e) => setVisitorEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-[#113222]/20 bg-white px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="visit-notes"
          className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
        >
          Notes (Optional)
        </label>
        <textarea
          id="visit-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any specific questions or family viewing requirements..."
          className="w-full rounded-xl border border-[#113222]/20 bg-white px-3.5 py-2.5 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || !propertyId}
        className="focus-ring inline-flex items-center gap-2 rounded-full bg-[#113222] px-6 py-3 text-sm font-semibold text-[#F7F5EF] transition hover:bg-[#123F34] disabled:opacity-60"
      >
        <Calendar className="h-4 w-4 text-[#DFC186]" />
        <span>{submitting ? "Requesting Slot..." : "Request Viewing Appointment"}</span>
      </button>
    </form>
  );
}
