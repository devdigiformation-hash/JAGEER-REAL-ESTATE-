import { desc } from "drizzle-orm";
import { requireStaffPageSession } from "@/lib/auth/guards";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { agents, enquiries } from "@/lib/db/schema";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminLeadsClient } from "@/components/admin/AdminLeadsClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const session = await requireStaffPageSession("/admin/leads");
  const db = isDatabaseConfigured() ? getDb() : null;
  const [enqRows, agentRows] = db
    ? await Promise.all([
        db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
        db.select({ id: agents.id, name: agents.name }).from(agents),
      ])
    : [[], []];

  return (
    <AdminShell
      userName={session.name}
      userRole={session.role}
      title="Lead Conversion Pipeline"
      subtitle="Track leads from new enquiry through qualified, viewing scheduled, negotiation, closed, or lost."
    >
      <AdminLeadsClient
        initialItems={enqRows.map((e) => ({
          ...e,
          createdAt: e.createdAt.toISOString(),
        }))}
        agents={agentRows}
      />
    </AdminShell>
  );
}
