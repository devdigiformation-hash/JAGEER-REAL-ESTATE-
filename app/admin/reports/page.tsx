import { desc } from "drizzle-orm";
import { requireStaffPageSession } from "@/lib/auth/guards";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { agents, enquiries, properties, visits } from "@/lib/db/schema";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminReportsClient } from "@/components/admin/AdminReportsClient";
import type { ReportRow } from "@/lib/reports/export";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const session = await requireStaffPageSession("/admin/reports");
  const db = isDatabaseConfigured() ? getDb() : null;

  const [agentRows, propRows, enqRows, visitRows] = db
    ? await Promise.all([
        db.select().from(agents),
        db.select().from(properties).orderBy(desc(properties.createdAt)),
        db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
        db.select().from(visits).orderBy(desc(visits.createdAt)),
      ])
    : [[], [], [], []];

  const agentMap = new Map(agentRows.map((a) => [a.id, a.name]));
  const propMap = new Map(propRows.map((p) => [p.id, p]));

  const initialRows: ReportRow[] = [
    ...propRows.map((p) => ({
      category: "Property",
      reference: p.listingCode,
      titleOrSubject: p.title,
      city: `${p.city} — ${p.locality}`,
      status: p.status,
      assignedAgent: (p.agentId && agentMap.get(p.agentId)) || "Unassigned",
      createdAt: p.createdAt.toISOString(),
      detail: `${p.intent.toUpperCase()} · ${p.areaValue} ${p.areaUnit}`,
    })),
    ...enqRows.map((e) => ({
      category: "Lead/Enquiry",
      reference: e.referenceCode,
      titleOrSubject: e.subject,
      city: (e.propertyId && propMap.get(e.propertyId)?.city) || "—",
      status: e.leadStatus,
      assignedAgent:
        (e.assignedAgentId && agentMap.get(e.assignedAgentId)) || "Unassigned",
      createdAt: e.createdAt.toISOString(),
      detail: `${e.customerName} (${e.source})`,
    })),
    ...visitRows.map((v) => ({
      category: "Viewing",
      reference: v.referenceCode,
      titleOrSubject: propMap.get(v.propertyId)?.title || v.propertyId,
      city: propMap.get(v.propertyId)?.city || "—",
      status: v.status,
      assignedAgent: (v.agentId && agentMap.get(v.agentId)) || "Unassigned",
      createdAt: v.scheduledAt.toISOString(),
      detail: `${v.visitorName} (${v.slotKey})`,
    })),
  ];

  const byCity = propRows.reduce<Record<string, number>>((acc, p) => {
    acc[p.city] = (acc[p.city] ?? 0) + 1;
    return acc;
  }, {});
  const byType = propRows.reduce<Record<string, number>>((acc, p) => {
    acc[p.propertyType] = (acc[p.propertyType] ?? 0) + 1;
    return acc;
  }, {});
  const bySource = enqRows.reduce<Record<string, number>>((acc, e) => {
    acc[e.source] = (acc[e.source] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <AdminShell
      userName={session.name}
      userRole={session.role}
      title="Reports & Exports (CSV / XLSX / PDF)"
      subtitle="Filter operational data across arbitrary date ranges and export consistent files without fabricated revenue."
    >
      <AdminReportsClient
        agents={agentRows.map((a) => ({ id: a.id, name: a.name }))}
        initialRows={initialRows}
        initialSummary={{
          propertiesCount: propRows.length,
          enquiriesCount: enqRows.length,
          visitsCount: visitRows.length,
          byCity,
          byType,
          bySource,
        }}
      />
    </AdminShell>
  );
}
