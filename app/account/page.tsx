import { redirect } from "next/navigation";
import Link from "next/link";
import { desc, eq, or } from "drizzle-orm";
import { getCurrentSession } from "@/lib/auth/session";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { enquiries, savedProperties, visits } from "@/lib/db/schema";
import { AccountShell } from "@/components/account/AccountShell";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login?next=/account");

  let favCount = 0;
  let enqCount = 0;
  let visitCount = 0;

  if (isDatabaseConfigured()) {
    const db = getDb();
    const [favs, enqs, vsts] = await Promise.all([
      db
        .select({ id: savedProperties.id })
        .from(savedProperties)
        .where(eq(savedProperties.userId, session.id)),
      db
        .select({ id: enquiries.id })
        .from(enquiries)
        .where(
          or(
            eq(enquiries.userId, session.id),
            eq(enquiries.customerEmail, session.email.toLowerCase()),
          ),
        )
        .orderBy(desc(enquiries.createdAt)),
      db
        .select({ id: visits.id })
        .from(visits)
        .where(
          or(
            eq(visits.userId, session.id),
            eq(visits.visitorEmail, session.email.toLowerCase()),
          ),
        ),
    ]);
    favCount = favs.length;
    enqCount = enqs.length;
    visitCount = vsts.length;
  }

  return (
    <AccountShell
      userName={session.name}
      userEmail={session.email}
      userRole={session.role}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/account/saved"
          className="rounded-3xl border border-[#113222]/12 bg-white p-6 shadow-sm hover:border-[#C69A51]"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-[#85652D]">
            Saved Shortlist
          </p>
          <p className="mt-2 font-display text-4xl font-bold text-[#113222]">
            {favCount}
          </p>
          <p className="mt-1 text-xs text-[#4D5C55]">View favorite properties</p>
        </Link>

        <Link
          href="/account/enquiries"
          className="rounded-3xl border border-[#113222]/12 bg-white p-6 shadow-sm hover:border-[#C69A51]"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-[#85652D]">
            My Enquiries
          </p>
          <p className="mt-2 font-display text-4xl font-bold text-[#113222]">
            {enqCount}
          </p>
          <p className="mt-1 text-xs text-[#4D5C55]">Track advisor responses</p>
        </Link>

        <Link
          href="/account/visits"
          className="rounded-3xl border border-[#113222]/12 bg-white p-6 shadow-sm hover:border-[#C69A51]"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-[#85652D]">
            Scheduled Visits
          </p>
          <p className="mt-2 font-display text-4xl font-bold text-[#113222]">
            {visitCount}
          </p>
          <p className="mt-1 text-xs text-[#4D5C55]">Manage viewing slots</p>
        </Link>
      </div>

      <div className="mt-6 rounded-3xl border border-[#113222]/12 bg-white p-6">
        <h2 className="font-display text-2xl font-bold text-[#113222]">
          Quick Actions
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/properties"
            className="rounded-full bg-[#113222] px-5 py-2.5 text-xs font-semibold text-[#F7F5EF]"
          >
            Browse Properties
          </Link>
          <Link
            href="/book-visit"
            className="rounded-full border border-[#113222]/20 px-5 py-2.5 text-xs font-semibold text-[#113222]"
          >
            Request New Viewing
          </Link>
          <Link
            href="/sell-with-us"
            className="rounded-full border border-[#113222]/20 px-5 py-2.5 text-xs font-semibold text-[#113222]"
          >
            Submit a Property
          </Link>
        </div>
      </div>
    </AccountShell>
  );
}
