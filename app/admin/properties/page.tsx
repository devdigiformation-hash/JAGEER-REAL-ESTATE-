import { desc } from "drizzle-orm";
import { requireStaffPageSession } from "@/lib/auth/guards";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { properties } from "@/lib/db/schema";
import { hasCapability } from "@/lib/domain/permissions";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminPropertiesClient } from "@/components/admin/AdminPropertiesClient";

export const dynamic = "force-dynamic";

export default async function AdminPropertiesPage() {
  const session = await requireStaffPageSession("/admin/properties");
  const rows = isDatabaseConfigured()
    ? await getDb()
        .select()
        .from(properties)
        .orderBy(desc(properties.updatedAt))
    : [];

  return (
    <AdminShell
      userName={session.name}
      userRole={session.role}
      title="Properties & Moderation Queue"
      subtitle="Create listings, approve owner submissions, and manage publication statuses."
    >
      <AdminPropertiesClient
        initialProperties={rows}
        canModerate={hasCapability(session.role, "properties:moderate")}
      />
    </AdminShell>
  );
}
