"use client";

import React, { useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import type { ReportRow } from "@/lib/reports/export";

interface AdminReportsClientProps {
  agents: Array<{ id: string; name: string }>;
  initialRows: ReportRow[];
  initialSummary: {
    propertiesCount: number;
    enquiriesCount: number;
    visitsCount: number;
    byCity: Record<string, number>;
    byType: Record<string, number>;
    bySource: Record<string, number>;
  };
}

export function AdminReportsClient({
  agents,
  initialRows,
  initialSummary,
}: AdminReportsClientProps) {
  const [windowPreset, setWindowPreset] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [city, setCity] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [agentId, setAgentId] = useState("");
  const [rows, setRows] = useState(initialRows);
  const [summary, setSummary] = useState(initialSummary);
  const [loading, setLoading] = useState(false);

  const buildQuery = (format?: string) => {
    const p = new URLSearchParams();
    if (fromDate) p.set("from", fromDate);
    if (toDate) p.set("to", toDate);
    if (!fromDate && !toDate) p.set("window", windowPreset);
    if (city) p.set("city", city);
    if (propertyType) p.set("propertyType", propertyType);
    if (agentId) p.set("agentId", agentId);
    if (format) p.set("format", format);
    return p.toString();
  };

  const applyFilter = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/reports?${buildQuery("json")}`);
      if (res.ok) {
        const data = (await res.json()) as {
          rows: ReportRow[];
          summary: AdminReportsClientProps["initialSummary"];
        };
        setRows(data.rows);
        setSummary(data.summary);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={applyFilter}
        className="grid gap-3 rounded-3xl border border-[#113222]/15 bg-white p-5 sm:grid-cols-3 lg:grid-cols-6"
      >
        <select
          aria-label="Date preset"
          value={windowPreset}
          onChange={(e) => {
            setWindowPreset(e.target.value);
            setFromDate("");
            setToDate("");
          }}
          className="rounded-xl border border-[#113222]/20 px-3 py-2 text-xs font-semibold"
        >
          <option value="all">All History</option>
          <option value="7d">Last 7 Days</option>
          <option value="month">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
          <option value="year">Last 12 Months</option>
        </select>
        <input
          type="date"
          aria-label="From date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="rounded-xl border border-[#113222]/20 px-3 py-2 text-xs"
        />
        <input
          type="date"
          aria-label="To date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="rounded-xl border border-[#113222]/20 px-3 py-2 text-xs"
        />
        <select
          aria-label="Filter City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="rounded-xl border border-[#113222]/20 px-3 py-2 text-xs"
        >
          <option value="">All Cities</option>
          <option value="Lahore">Lahore</option>
          <option value="Islamabad">Islamabad</option>
          <option value="Rawalpindi">Rawalpindi</option>
          <option value="Karachi">Karachi</option>
          <option value="Multan">Multan</option>
        </select>
        <select
          aria-label="Filter Property Type"
          value={propertyType}
          onChange={(e) => setPropertyType(e.target.value)}
          className="rounded-xl border border-[#113222]/20 px-3 py-2 text-xs"
        >
          <option value="">All Property Types</option>
          <option value="house">House</option>
          <option value="apartment">Apartment</option>
          <option value="plot">Plot</option>
          <option value="shop">Shop</option>
          <option value="office">Office</option>
          <option value="commercial">Commercial</option>
        </select>
        <select
          aria-label="Filter Advisor"
          value={agentId}
          onChange={(e) => setAgentId(e.target.value)}
          className="rounded-xl border border-[#113222]/20 px-3 py-2 text-xs"
        >
          <option value="">All Advisors</option>
          {agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-3 lg:col-span-6">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#113222] px-5 py-2 text-xs font-semibold text-[#F7F5EF]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Apply Report Filters</span>
          </button>

          <div className="flex flex-wrap gap-2">
            {(["csv", "xlsx", "pdf"] as const).map((fmt) => (
              <a
                key={fmt}
                href={`/api/admin/reports?${buildQuery(fmt)}`}
                data-testid={`export-${fmt}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#113222]/20 bg-[#EFECE3] px-4 py-2 text-xs font-bold uppercase text-[#113222] hover:bg-[#C69A51]/25"
              >
                <Download className="h-3.5 w-3.5 text-[#85652D]" />
                <span>Export {fmt.toUpperCase()}</span>
              </a>
            ))}
          </div>
        </div>
      </form>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#113222]/12 bg-white p-5">
          <p className="text-xs font-bold uppercase text-[#85652D]">Properties</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#113222]">
            {summary.propertiesCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#113222]/12 bg-white p-5">
          <p className="text-xs font-bold uppercase text-[#85652D]">Leads / Enquiries</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#113222]">
            {summary.enquiriesCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#113222]/12 bg-white p-5">
          <p className="text-xs font-bold uppercase text-[#85652D]">Viewings</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#113222]">
            {summary.visitsCount}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[#113222]/12 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#113222] text-[#F7F5EF]">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Title / Subject</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Advisor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#113222]/10">
            {rows.map((r, idx) => (
              <tr key={`${r.reference}-${idx}`}>
                <td className="px-4 py-3 font-semibold">{r.category}</td>
                <td className="px-4 py-3 text-[#85652D]">{r.reference}</td>
                <td className="px-4 py-3">{r.titleOrSubject}</td>
                <td className="px-4 py-3">{r.city}</td>
                <td className="px-4 py-3 uppercase">{r.status}</td>
                <td className="px-4 py-3">{r.assignedAgent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
