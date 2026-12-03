import { requireStaffPageSession } from "@/lib/auth/guards";
import { getPublicAgents } from "@/lib/db/queries";
import { hasCapability } from "@/lib/domain/permissions";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAgentsClient } from "@/components/admin/AdminAgentsClient";

export const dynamic = "force-dynamic";

export default async function AdminAgentsPage() {
  const session = await requireStaffPageSession("/admin/agents");
  const list = await getPublicAgents();

  return (
    <AdminShell
      userName={session.name}
      userRole={session.role}
      title="Advisory Team Management"
      subtitle="Manage demo or operator-confirmed property advisors."
    >
      {hasCapability(session.role, "agents:manage") ? (
        <AdminAgentsClient initialAgents={list} />
      ) : (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Agent creation requires Agency Admin or Super Admin permissions.
        </div>
      )}
    </AdminShell>
  );
}
