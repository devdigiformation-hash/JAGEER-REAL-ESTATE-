"use client";

import React, { useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { VISIT_STATUSES } from "@/lib/domain/formatters";

export interface AdminVisitItem {
  id: string;
  referenceCode: string;
  propertyTitle: string;
  listingCode: string;
  visitorName: string;
  visitorPhone: string;
  visitorEmail: string;
  scheduledAt: string;
  slotKey: string;
  status: string;
  notes: string | null;
}

export function AdminVisitsClient({
  initialItems,
}: {
  initialItems: AdminVisitItem[];
}) {
  const [items, setItems] = useState(initialItems);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const updateVisitStatus = async (id: string, status: string) => {
    setError("");
    setFeedback("");
    const res = await fetch(`/api/visits/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = (await res.json()) as {
      error?: string;
      visit?: { id: string; status: string };
    };
    if (!res.ok) {
      setError(json.error || "Unable to update viewing status");
      return;
    }
    setItems((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status } : v)),
    );
    setFeedback(`Viewing updated to ${status}`);
  };

  return (
    <div className="space-y-4">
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

      {items.map((v) => (
        <div
          key={v.id}
          className="flex flex-col justify-between gap-4 rounded-3xl border border-[#113222]/12 bg-white p-5 sm:flex-row sm:items-center"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-[#85652D]">{v.referenceCode}</span>
              <span className="rounded-full bg-[#EFECE3] px-2.5 py-0.5 font-semibold uppercase text-[#113222]">
                {v.status}
              </span>
              <span className="text-[#4D5C55]">{v.listingCode}</span>
            </div>
            <h2 className="mt-1 font-display text-lg font-bold text-[#113222]">
              {v.propertyTitle}
            </h2>
            <p className="text-xs text-[#4D5C55]">
              Visitor: {v.visitorName} ({v.visitorPhone}) · Slot:{" "}
              {new Date(v.scheduledAt).toLocaleString("en-PK")}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {VISIT_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                disabled={v.status === st}
                onClick={() => updateVisitStatus(v.id, st)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  v.status === st
                    ? "bg-[#113222] text-[#F7F5EF]"
                    : "border border-[#113222]/20 bg-white text-[#113222] hover:bg-[#EFECE3]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
