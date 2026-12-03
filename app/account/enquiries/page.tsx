import { redirect } from "next/navigation";
import { desc, eq, or } from "drizzle-orm";
import { getCurrentSession } from "@/lib/auth/session";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { enquiries } from "@/lib/db/schema";
import { AccountShell } from "@/components/account/AccountShell";

export const dynamic = "force-dynamic";

export default async function AccountEnquiriesPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login?next=/account/enquiries");

  const rows = isDatabaseConfigured()
    ? await getDb()
        .select()
        .from(enquiries)
        .where(
          or(
            eq(enquiries.userId, session.id),
            eq(enquiries.customerEmail, session.email.toLowerCase()),
          ),
        )
        .orderBy(desc(enquiries.createdAt))
    : [];

  return (
    <AccountShell
      userName={session.name}
      userEmail={session.email}
      userRole={session.role}
    >
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#113222]">
          My Enquiries ({rows.length})
        </h2>
        {rows.length === 0 ? (
          <div className="rounded-3xl border border-[#113222]/12 bg-white p-8 text-sm text-[#4D5C55]">
            No enquiries submitted under your account yet.
          </div>
        ) : (
          rows.map((enq) => (
            <div
              key={enq.id}
              className="rounded-3xl border border-[#113222]/12 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#85652D]">
                  {enq.referenceCode} · {new Date(enq.createdAt).toLocaleDateString("en-PK")}
                </span>
                <span className="rounded-full bg-[#EFECE3] px-3 py-1 text-xs font-bold uppercase text-[#113222]">
                  {enq.leadStatus.replace("_", " ")}
                </span>
              </div>
              <h3 className="mt-2 font-display text-xl font-bold text-[#113222]">
                {enq.subject}
              </h3>
              <p className="mt-2 text-sm text-[#4D5C55]">{enq.message}</p>
            </div>
          ))
        )}
      </div>
    </AccountShell>
  );
}
