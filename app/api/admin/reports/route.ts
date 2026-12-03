import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, gte, lte } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { agents, enquiries, properties, visits } from "@/lib/db/schema";
import { getSessionFromRequest } from "@/lib/auth/session";
import { hasCapability } from "@/lib/domain/permissions";
import {
  buildCsvBuffer,
  buildPdfBuffer,
  buildXlsxBuffer,
  type ReportRow,
} from "@/lib/reports/export";

function resolveDateWindow(params: URLSearchParams): {
  from?: Date;
  to?: Date;
  label: string;
} {
  const fromStr = params.get("from");
  const toStr = params.get("to");
  const windowParam = params.get("window") || "all";

  if (fromStr || toStr) {
    const from = fromStr && !Number.isNaN(Date.parse(fromStr)) ? new Date(fromStr) : undefined;
    const to = toStr && !Number.isNaN(Date.parse(toStr)) ? new Date(toStr) : undefined;
    return {
      from,
      to,
      label: `${fromStr || "Start"} to ${toStr || "Present"}`,
    };
  }

  const now = new Date();
  if (windowParam === "7d") {
    return { from: new Date(now.getTime() - 7 * 86400_000), to: now, label: "Last 7 Days" };
  }
  if (windowParam === "30d" || windowParam === "month") {
    return { from: new Date(now.getTime() - 30 * 86400_000), to: now, label: "Last 30 Days" };
  }
  if (windowParam === "90d") {
    return { from: new Date(now.getTime() - 90 * 86400_000), to: now, label: "Last 90 Days" };
  }
  if (windowParam === "year") {
    return { from: new Date(now.getTime() - 365 * 86400_000), to: now, label: "Last 12 Months" };
  }
  return { label: "All Historical Records" };
}

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasCapability(session.role, "reports:export")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const params = req.nextUrl.searchParams;
  const format = params.get("format") || "json";
  const cityFilter = params.get("city")?.trim() || "";
  const typeFilter = params.get("propertyType")?.trim() || "";
  const agentFilter = params.get("agentId")?.trim() || "";
  const win = resolveDateWindow(params);

  const db = getDb();
  const [agentRows, propRows, enqRows, visitRows] = await Promise.all([
    db.select().from(agents),
    db
      .select()
      .from(properties)
      .where(
        and(
          win.from ? gte(properties.createdAt, win.from) : undefined,
          win.to ? lte(properties.createdAt, win.to) : undefined,
          cityFilter ? eq(properties.city, cityFilter) : undefined,
          typeFilter ? eq(properties.propertyType, typeFilter) : undefined,
          agentFilter ? eq(properties.agentId, agentFilter) : undefined,
        ),
      )
      .orderBy(desc(properties.createdAt)),
    db
      .select()
      .from(enquiries)
      .where(
        and(
          win.from ? gte(enquiries.createdAt, win.from) : undefined,
          win.to ? lte(enquiries.createdAt, win.to) : undefined,
          agentFilter ? eq(enquiries.assignedAgentId, agentFilter) : undefined,
        ),
      )
      .orderBy(desc(enquiries.createdAt)),
    db
      .select()
      .from(visits)
      .where(
        and(
          win.from ? gte(visits.createdAt, win.from) : undefined,
          win.to ? lte(visits.createdAt, win.to) : undefined,
          agentFilter ? eq(visits.agentId, agentFilter) : undefined,
        ),
      )
      .orderBy(desc(visits.createdAt)),
  ]);

  const agentMap = new Map(agentRows.map((a) => [a.id, a.name]));
  const propMap = new Map(propRows.map((p) => [p.id, p]));

  const rows: ReportRow[] = [
    ...propRows.map((p) => ({
      category: "Property",
      reference: p.listingCode,
      titleOrSubject: p.title,
      city: `${p.city} — ${p.locality}`,
      status: p.status,
      assignedAgent: (p.agentId && agentMap.get(p.agentId)) || "Unassigned",
      createdAt: p.createdAt.toISOString(),
      detail: `${p.intent.toUpperCase()} · ${p.areaValue} ${p.areaUnit} · PKR ${p.pricePkr.toLocaleString("en-PK")}`,
    })),
    ...enqRows.map((e) => {
      const linked = e.propertyId ? propMap.get(e.propertyId) : undefined;
      return {
        category: "Lead/Enquiry",
        reference: e.referenceCode,
        titleOrSubject: e.subject,
        city: linked?.city || "—",
        status: e.leadStatus,
        assignedAgent:
          (e.assignedAgentId && agentMap.get(e.assignedAgentId)) || "Unassigned",
        createdAt: e.createdAt.toISOString(),
        detail: `${e.customerName} (${e.source})`,
      };
    }),
    ...visitRows.map((v) => {
      const linked = propMap.get(v.propertyId);
      return {
        category: "Viewing",
        reference: v.referenceCode,
        titleOrSubject: linked?.title || v.propertyId,
        city: linked?.city || "—",
        status: v.status,
        assignedAgent: (v.agentId && agentMap.get(v.agentId)) || "Unassigned",
        createdAt: v.scheduledAt.toISOString(),
        detail: `${v.visitorName} (${v.slotKey})`,
      };
    }),
  ];

  const meta = {
    title: "Jageer Real Estate Report",
    generatedAt: new Date().toISOString(),
    dateRangeLabel: win.label,
    totalRows: rows.length,
  };

  if (format === "csv") {
    const csv = buildCsvBuffer(rows);
    return new NextResponse(new Uint8Array(csv), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="jageer-report.csv"`,
      },
    });
  }

  if (format === "xlsx") {
    const xlsx = await buildXlsxBuffer(rows, meta);
    return new NextResponse(new Uint8Array(xlsx), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="jageer-report.xlsx"`,
      },
    });
  }

  if (format === "pdf") {
    const pdf = buildPdfBuffer(rows, meta);
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="jageer-report.pdf"`,
      },
    });
  }

  // Group breakdown for JSON summary dashboard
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

  return NextResponse.json({
    meta,
    summary: {
      propertiesCount: propRows.length,
      enquiriesCount: enqRows.length,
      visitsCount: visitRows.length,
      byCity,
      byType,
      bySource,
    },
    rows,
  });
}
