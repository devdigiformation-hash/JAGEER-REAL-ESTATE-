"use client";

import React, { useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { LEAD_STATUSES } from "@/lib/domain/formatters";
import type { LeadNoteItem } from "@/lib/db/schema";

export interface AdminEnquiryItem {
  id: string;
  referenceCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  subject: string;
  message: string;
  source: string;
  leadStatus: string;
  assignedAgentId: string | null;
  notes: LeadNoteItem[];
  createdAt: string;
}

export interface AgentOption {
  id: string;
  name: string;
}

export function AdminLeadsClient({
  initialItems,
  agents,
}: {
  initialItems: AdminEnquiryItem[];
  agents: AgentOption[];
}) {
  const [items, setItems] = useState(initialItems);
  const [statusFilter, setStatusFilter] = useState("all");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const visible =
    statusFilter === "all"
      ? items
      : items.filter((e) => e.leadStatus === statusFilter);

  const patchLead = async (
    id: string,
    payload: { leadStatus?: string; assignedAgentId?: string | null; note?: string },
  ) => {
    setError("");
    setFeedback("");
    const res = await fetch(`/api/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as {
      error?: string;
      enquiry?: AdminEnquiryItem;
    };
    if (!res.ok) {
      setError(json.error || "Failed to update lead");
      return;
    }
    if (json.enquiry) {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? json.enquiry! : item)),
      );
      setFeedback(`Updated ${json.enquiry.referenceCode}`);
      if (payload.note) {
        setNoteDrafts((d) => ({ ...d, [id]: "" }));
      }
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

      <div className="flex flex-wrap gap-1.5">
        {["all", ...LEAD_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
              statusFilter === st
                ? "bg-[#113222] text-[#F7F5EF]"
                : "border border-[#113222]/15 bg-white text-[#113222]"
            }`}
          >
            {st.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visible.map((lead) => (
          <div
            key={lead.id}
            className="rounded-3xl border border-[#113222]/12 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#85652D]">
                {lead.referenceCode} · {lead.source} ·{" "}
                {new Date(lead.createdAt).toLocaleDateString("en-PK")}
              </span>
              <span className="rounded-full bg-[#EFECE3] px-3 py-1 text-xs font-bold uppercase text-[#113222]">
                {lead.leadStatus.replace("_", " ")}
              </span>
            </div>

            <h2 className="mt-2 font-display text-xl font-bold text-[#113222]">
              {lead.subject}
            </h2>
            <p className="mt-1 text-xs font-medium text-[#4D5C55]">
              {lead.customerName} · {lead.customerPhone} · {lead.customerEmail}
            </p>
            <p className="mt-2 text-sm text-[#17211D]/85">{lead.message}</p>

            <div className="mt-4 grid gap-3 border-t border-[#113222]/10 pt-4 sm:grid-cols-2">
              <select
                aria-label={`Lead status for ${lead.referenceCode}`}
                value={lead.leadStatus}
                onChange={(e) => patchLead(lead.id, { leadStatus: e.target.value })}
                className="rounded-xl border border-[#113222]/20 px-3 py-2 text-xs font-semibold"
              >
                {LEAD_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    Status: {st.replace("_", " ")}
                  </option>
                ))}
              </select>

              <select
                aria-label={`Assign advisor for ${lead.referenceCode}`}
                value={lead.assignedAgentId || ""}
                onChange={(e) =>
                  patchLead(lead.id, { assignedAgentId: e.target.value || null })
                }
                className="rounded-xl border border-[#113222]/20 px-3 py-2 text-xs font-semibold"
              >
                <option value="">Unassigned Advisor</option>
                {agents.map((ag) => (
                  <option key={ag.id} value={ag.id}>
                    Advisor: {ag.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={noteDrafts[lead.id] || ""}
                onChange={(e) =>
                  setNoteDrafts((d) => ({ ...d, [lead.id]: e.target.value }))
                }
                placeholder="Add timestamped follow-up note..."
                className="flex-1 rounded-xl border border-[#113222]/20 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const txt = noteDrafts[lead.id]?.trim();
                  if (txt) patchLead(lead.id, { note: txt });
                }}
                className="rounded-xl bg-[#113222] px-4 py-2 text-xs font-semibold text-[#F7F5EF]"
              >
                Add Note
              </button>
            </div>

            {lead.notes?.length > 0 && (
              <ul className="mt-3 space-y-1.5 rounded-2xl bg-[#F7F5EF] p-3 text-xs text-[#4D5C55]">
                {lead.notes.slice(-4).map((n) => (
                  <li key={n.id}>
                    <strong className="text-[#113222]">{n.author}</strong> (
                    {new Date(n.createdAt).toLocaleDateString("en-PK")}): {n.text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
