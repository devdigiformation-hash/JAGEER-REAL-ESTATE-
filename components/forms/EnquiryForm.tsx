"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

interface EnquiryFormProps {
  propertyId?: string;
  defaultSubject?: string;
  source?: "web" | "property_page";
  defaultName?: string;
  defaultEmail?: string;
}

export function EnquiryForm({
  propertyId,
  defaultSubject = "",
  source = "web",
  defaultName = "",
  defaultEmail = "",
}: EnquiryFormProps) {
  const [customerName, setCustomerName] = useState(defaultName);
  const [customerEmail, setCustomerEmail] = useState(defaultEmail);
  const [customerPhone, setCustomerPhone] = useState("");
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: propertyId || null,
          customerName,
          customerEmail,
          customerPhone,
          subject,
          message,
          source,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        message?: string;
        emailDispatched?: boolean;
      };
      if (!res.ok) {
        setError(json.error || "Unable to submit enquiry");
      } else {
        setSuccessMsg(
          json.message ||
            "Enquiry saved successfully. Advisors review all enquiries in the operations portal.",
        );
        setMessage("");
      }
    } catch {
      setError("Network error while sending enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" data-testid="enquiry-form">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="enq-name"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Full Name *
          </label>
          <input
            id="enq-name"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g. Usman Tariq"
            className="w-full rounded-xl border border-[#113222]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#113222] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="enq-phone"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Phone / WhatsApp *
          </label>
          <input
            id="enq-phone"
            required
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="03XX-XXXXXXX"
            className="w-full rounded-xl border border-[#113222]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#113222] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="enq-email"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Email Address *
          </label>
          <input
            id="enq-email"
            type="email"
            required
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[#113222]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#113222] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="enq-subject"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
          >
            Subject *
          </label>
          <input
            id="enq-subject"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Property details or advisory question"
            className="w-full rounded-xl border border-[#113222]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#113222] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="enq-message"
          className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
        >
          Message *
        </label>
        <textarea
          id="enq-message"
          required
          rows={4}
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share preferred city, budget in PKR, or questions about this property..."
          className="w-full rounded-xl border border-[#113222]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#113222] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="focus-ring inline-flex items-center gap-2 rounded-full bg-[#113222] px-6 py-3 text-sm font-semibold text-[#F7F5EF] transition hover:bg-[#123F34] disabled:opacity-60"
      >
        <Send className="h-4 w-4 text-[#DFC186]" />
        <span>{submitting ? "Sending..." : "Submit Enquiry"}</span>
      </button>
    </form>
  );
}
