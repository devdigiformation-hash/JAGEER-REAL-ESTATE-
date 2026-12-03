import { redirect } from "next/navigation";
import { desc, eq, or } from "drizzle-orm";
import { getCurrentSession } from "@/lib/auth/session";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { properties, visits } from "@/lib/db/schema";
import { AccountShell } from "@/components/account/AccountShell";

export const dynamic = "force-dynamic";

export default async function AccountVisitsPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login?next=/account/visits");

  const rows = isDatabaseConfigured()
    ? await getDb()
        .select({
          visit: visits,
          propertyTitle: properties.title,
          propertyCity: properties.city,
          listingCode: properties.listingCode,
        })
        .from(visits)
        .innerJoin(properties, eq(visits.propertyId, properties.id))
        .where(
          or(
            eq(visits.userId, session.id),
            eq(visits.visitorEmail, session.email.toLowerCase()),
          ),
        )
        .orderBy(desc(visits.scheduledAt))
    : [];

  return (
    <AccountShell
      userName={session.name}
      userEmail={session.email}
      userRole={session.role}
    >
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#113222]">
          My Viewing Appointments ({rows.length})
        </h2>
        {rows.length === 0 ? (
          <div className="rounded-3xl border border-[#113222]/12 bg-white p-8 text-sm text-[#4D5C55]">
            You have no scheduled viewings yet.
          </div>
        ) : (
          rows.map(({ visit, propertyTitle, propertyCity, listingCode }) => (
            <div
              key={visit.id}
              className="rounded-3xl border border-[#113222]/12 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#85652D]">
                  {visit.referenceCode} · {listingCode}
                </span>
                <span className="rounded-full bg-[#EFECE3] px-3 py-1 text-xs font-bold uppercase text-[#113222]">
                  {visit.status}
                </span>
              </div>
              <h3 className="mt-2 font-display text-xl font-bold text-[#113222]">
                {propertyTitle}
              </h3>
              <p className="mt-1 text-xs text-[#4D5C55]">
                {propertyCity} · Scheduled for{" "}
                {new Date(visit.scheduledAt).toLocaleString("en-PK")}
              </p>
              {visit.notes && (
                <p className="mt-2 text-sm text-[#17211D]/80">{visit.notes}</p>
              )}
            </div>
          ))
        )}
      </div>
    </AccountShell>
  );
}
