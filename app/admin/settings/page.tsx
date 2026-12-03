import { requireStaffPageSession } from "@/lib/auth/guards";
import { getSiteSettings } from "@/lib/db/queries";
import { hasCapability } from "@/lib/domain/permissions";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await requireStaffPageSession("/admin/settings");
  const settings = await getSiteSettings();

  return (
    <AdminShell
      userName={session.name}
      userRole={session.role}
      title="Agency Contact & Concept Configuration"
      subtitle="Configure verified contact channels and physical office address once confirmed."
    >
      {hasCapability(session.role, "settings:manage") ? (
        <AdminSettingsClient initialSettings={settings} />
      ) : (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Settings updates require Agency Admin or Super Admin role.
        </div>
      )}
    </AdminShell>
  );
}
