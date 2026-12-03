import Link from "next/link";
import { desc } from "drizzle-orm";
import { requireStaffPageSession } from "@/lib/auth/guards";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { auditLogs, enquiries, properties, visits } from "@/lib/db/schema";
import { AdminShell } from "@/components/admin/AdminShell";
import { LEAD_STATUSES } from "@/lib/domain/formatters";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireStaffPageSession("/admin");
  const db = isDatabaseConfigured() ? getDb() : null;

  const [allProps, allEnqs, allVisits, recentAudit] = db
    ? await Promise.all([
        db.select().from(properties),
        db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
        db.select().from(visits).orderBy(desc(visits.scheduledAt)),
        db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(8),
      ])
    : [[], [], [], []];

  const kpis = [
    {
      label: "Published Listings",
      value: allProps.filter((p) => p.status === "published").length,
      href: "/admin/properties",
    },
    {
      label: "Pending Moderation",
      value: allProps.filter((p) => p.status === "pending").length,
      href: "/admin/properties",
    },
    {
      label: "New Leads",
      value: allEnqs.filter((e) => e.leadStatus === "new").length,
      href: "/admin/leads",
    },
    {
      label: "Scheduled Viewings",
      value: allVisits.filter((v) =>
        ["requested", "confirmed", "rescheduled"].includes(v.status),
      ).length,
      href: "/admin/visits",
    },
  ];

  return (
    <AdminShell
      userName={session.name}
      userRole={session.role}
      title="Agency Operations Dashboard"
      subtitle="Live database metrics, moderation queue, conversion funnel, and recent activity."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <Link
            key={k.label}
            href={k.href}
            className="rounded-3xl border border-[#113222]/12 bg-white p-5 shadow-sm transition hover:border-[#C69A51]"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[#85652D]">
              {k.label}
            </p>
            <p className="mt-2 font-display text-4xl font-bold text-[#113222]">
              {k.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#113222]/12 bg-white p-6">
          <h2 className="font-display text-xl font-bold text-[#113222]">
            Lead Conversion Funnel
          </h2>
          <div className="mt-4 space-y-2.5">
            {LEAD_STATUSES.map((st) => {
              const count = allEnqs.filter((e) => e.leadStatus === st).length;
              const pct = allEnqs.length ? Math.round((count / allEnqs.length) * 100) : 0;
              return (
                <div key={st} className="space-y-1 text-xs">
                  <div className="flex justify-between font-semibold capitalize text-[#17211D]">
                    <span>{st.replace("_", " ")}</span>
                    <span>{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#EFECE3]">
                    <div
                      className="h-full bg-[#113222]"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-[#113222]/12 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#113222]">
              Recent Audit Activity
            </h2>
            <Link
              href="/admin/audit-logs"
              className="text-xs font-semibold text-[#85652D] hover:underline"
            >
              View All
            </Link>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs">
            {recentAudit.map((log) => (
              <li
                key={log.id}
                className="flex items-center justify-between rounded-xl bg-[#F7F5EF] px-3.5 py-2.5"
              >
                <div>
                  <span className="font-bold text-[#113222]">{log.action}</span>
                  <span className="ml-2 text-[#4D5C55]">by {log.actorEmail}</span>
                </div>
                <span className="text-[#4D5C55]">
                  {new Date(log.createdAt).toLocaleDateString("en-PK")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AdminShell>
  );
}
