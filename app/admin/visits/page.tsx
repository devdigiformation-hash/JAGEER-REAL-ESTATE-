import { desc, eq } from "drizzle-orm";
import { requireStaffPageSession } from "@/lib/auth/guards";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { properties, visits } from "@/lib/db/schema";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminVisitsClient } from "@/components/admin/AdminVisitsClient";

export const dynamic = "force-dynamic";

export default async function AdminVisitsPage() {
  const session = await requireStaffPageSession("/admin/visits");
  const rows = isDatabaseConfigured()
    ? await getDb()
        .select({
          visit: visits,
          propertyTitle: properties.title,
          listingCode: properties.listingCode,
        })
        .from(visits)
        .innerJoin(properties, eq(visits.propertyId, properties.id))
        .orderBy(desc(visits.scheduledAt))
    : [];

  return (
    <AdminShell
      userName={session.name}
      userRole={session.role}
      title="Property Viewing Appointments"
      subtitle="Confirm, reschedule, complete, or cancel viewing requests with overlap checks."
    >
      <AdminVisitsClient
        initialItems={rows.map(({ visit, propertyTitle, listingCode }) => ({
          id: visit.id,
          referenceCode: visit.referenceCode,
          propertyTitle,
          listingCode,
          visitorName: visit.visitorName,
          visitorPhone: visit.visitorPhone,
          visitorEmail: visit.visitorEmail,
          scheduledAt: visit.scheduledAt.toISOString(),
          slotKey: visit.slotKey,
          status: visit.status,
          notes: visit.notes,
        }))}
      />
    </AdminShell>
  );
}
