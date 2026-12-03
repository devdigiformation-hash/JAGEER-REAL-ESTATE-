import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import {
  agents,
  auditLogs,
  enquiries,
  properties,
  siteSettings,
  users,
  visits,
} from "@/lib/db/schema";
import { getSessionFromRequest } from "@/lib/auth/session";
import { hasCapability } from "@/lib/domain/permissions";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasCapability(session.role, "admin:access")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const db = getDb();
  const [allProps, allEnquiries, allVisits, allAgents, allUsers, recentAudit, settingsRows] =
    await Promise.all([
      db.select().from(properties).orderBy(desc(properties.updatedAt)),
      db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
      db.select().from(visits).orderBy(desc(visits.scheduledAt)),
      db.select().from(agents),
      db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          phone: users.phone,
          role: users.role,
          isActive: users.isActive,
          createdAt: users.createdAt,
        })
        .from(users)
        .orderBy(desc(users.createdAt)),
      hasCapability(session.role, "audit:read")
        ? db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(50)
        : Promise.resolve([]),
      db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1),
    ]);

  const kpis = {
    activeListings: allProps.filter((p) => p.status === "published").length,
    pendingModeration: allProps.filter((p) => p.status === "pending").length,
    reservedOrClosed: allProps.filter((p) =>
      ["reserved", "sold", "rented"].includes(p.status),
    ).length,
    totalLeads: allEnquiries.length,
    newLeads: allEnquiries.filter((e) => e.leadStatus === "new").length,
    scheduledVisits: allVisits.filter((v) =>
      ["requested", "confirmed", "rescheduled"].includes(v.status),
    ).length,
    completedVisits: allVisits.filter((v) => v.status === "completed").length,
    totalCustomers: allUsers.filter((u) => u.role === "customer").length,
  };

  const leadFunnel = {
    new: allEnquiries.filter((e) => e.leadStatus === "new").length,
    contacted: allEnquiries.filter((e) => e.leadStatus === "contacted").length,
    qualified: allEnquiries.filter((e) => e.leadStatus === "qualified").length,
    viewing_scheduled: allEnquiries.filter(
      (e) => e.leadStatus === "viewing_scheduled",
    ).length,
    negotiation: allEnquiries.filter((e) => e.leadStatus === "negotiation").length,
    closed: allEnquiries.filter((e) => e.leadStatus === "closed").length,
    lost: allEnquiries.filter((e) => e.leadStatus === "lost").length,
  };

  return NextResponse.json({
    kpis,
    leadFunnel,
    properties: allProps,
    enquiries: allEnquiries,
    visits: allVisits,
    agents: allAgents,
    customers: hasCapability(session.role, "customers:read")
      ? allUsers.filter((u) => u.role === "customer")
      : [],
    auditLogs: recentAudit,
    settings: settingsRows[0] ?? null,
  });
}
