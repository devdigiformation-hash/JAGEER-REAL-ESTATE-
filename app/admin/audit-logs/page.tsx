import { desc } from "drizzle-orm";
import { requireStaffPageSession } from "@/lib/auth/guards";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { auditLogs } from "@/lib/db/schema";
import { hasCapability } from "@/lib/domain/permissions";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const session = await requireStaffPageSession("/admin/audit-logs");
  const allowed = hasCapability(session.role, "audit:read");
  const logs =
    allowed && isDatabaseConfigured()
      ? await getDb()
          .select()
          .from(auditLogs)
          .orderBy(desc(auditLogs.createdAt))
          .limit(60)
      : [];

  return (
    <AdminShell
      userName={session.name}
      userRole={session.role}
      title="Security & Operations Audit Trail"
      subtitle="Immutable log of property moderation, lead updates, visits, settings, and registrations."
    >
      {!allowed ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Audit logs are restricted to Agency Admin and Super Admin roles.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-[#113222]/12 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#113222] text-[#F7F5EF]">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#113222]/10">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 text-[#4D5C55]">
                    {new Date(l.createdAt).toLocaleString("en-PK")}
                  </td>
                  <td className="px-4 py-3 font-bold text-[#113222]">{l.action}</td>
                  <td className="px-4 py-3">
                    {l.actorEmail} ({l.actorRole})
                  </td>
                  <td className="px-4 py-3">
                    {l.entityType}:{l.entityId.slice(0, 8)}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#4D5C55]">
                    {JSON.stringify(l.details)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
