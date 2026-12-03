"use client";

import React, { useState } from "react";
import { Save, CheckCircle2, AlertCircle } from "lucide-react";
import type { SiteSettingsRecord } from "@/lib/db/queries";

export function AdminSettingsClient({
  initialSettings,
}: {
  initialSettings: SiteSettingsRecord;
}) {
  const [agencyName, setAgencyName] = useState(initialSettings.agencyName);
  const [phone, setPhone] = useState(initialSettings.phone);
  const [whatsappUrl, setWhatsappUrl] = useState(initialSettings.whatsappUrl);
  const [whatsappFallbackUrl, setWhatsappFallbackUrl] = useState(
    initialSettings.whatsappFallbackUrl,
  );
  const [email, setEmail] = useState(initialSettings.email);
  const [officeAddress, setOfficeAddress] = useState(initialSettings.officeAddress);
  const [isConceptMode, setIsConceptMode] = useState(initialSettings.isConceptMode);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setErr("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agencyName,
          phone,
          whatsappUrl,
          whatsappFallbackUrl,
          email,
          officeAddress,
          isConceptMode,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) setErr(json.error || "Failed to update settings");
      else setMsg("Configuration updated and logged in audit trail.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-4 rounded-3xl border border-[#113222]/15 bg-white p-6 sm:p-8"
    >
      {err && (
        <div role="alert" className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="h-4 w-4" />
          <span>{err}</span>
        </div>
      )}
      {msg && (
        <div role="status" className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#113222]">
            Agency Name
          </label>
          <input
            required
            value={agencyName}
            onChange={(e) => setAgencyName(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#113222]">
            Contact Phone
          </label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#113222]">
            Primary WhatsApp URL
          </label>
          <input
            type="url"
            required
            value={whatsappUrl}
            onChange={(e) => setWhatsappUrl(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#113222]">
            Phone Fallback WhatsApp URL
          </label>
          <input
            type="url"
            required
            value={whatsappFallbackUrl}
            onChange={(e) => setWhatsappFallbackUrl(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#113222]">
            Agency Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#113222]">
            Office Address (Admin Only until verified)
          </label>
          <input
            required
            value={officeAddress}
            onChange={(e) => setOfficeAddress(e.target.value)}
            className="w-full rounded-xl border border-[#113222]/20 px-3 py-2.5 text-sm"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-[#17211D]">
        <input
          type="checkbox"
          checked={isConceptMode}
          onChange={(e) => setIsConceptMode(e.target.checked)}
        />
        <span>Concept / Portfolio Showcase Mode Active</span>
      </label>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-full bg-[#113222] px-6 py-2.5 text-sm font-semibold text-[#F7F5EF]"
      >
        <Save className="h-4 w-4 text-[#DFC186]" />
        <span>{saving ? "Saving..." : "Save Settings"}</span>
      </button>
    </form>
  );
}
