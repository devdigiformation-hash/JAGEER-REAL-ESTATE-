import { redirect } from "next/navigation";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getCurrentSession } from "@/lib/auth/session";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { properties, savedProperties, savedSearches } from "@/lib/db/schema";
import { AccountShell } from "@/components/account/AccountShell";
import { PropertyCard } from "@/components/properties/PropertyCard";

export const dynamic = "force-dynamic";

export default async function AccountSavedPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login?next=/account/saved");

  let favProps: Array<typeof properties.$inferSelect> = [];
  let searches: Array<typeof savedSearches.$inferSelect> = [];

  if (isDatabaseConfigured()) {
    const db = getDb();
    const favRows = await db
      .select({ property: properties })
      .from(savedProperties)
      .innerJoin(properties, eq(savedProperties.propertyId, properties.id))
      .where(eq(savedProperties.userId, session.id))
      .orderBy(desc(savedProperties.createdAt));
    favProps = favRows.map((r) => r.property);

    searches = await db
      .select()
      .from(savedSearches)
      .where(eq(savedSearches.userId, session.id))
      .orderBy(desc(savedSearches.createdAt));
  }

  return (
    <AccountShell
      userName={session.name}
      userEmail={session.email}
      userRole={session.role}
    >
      <div className="space-y-8">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#113222]">
            Saved Properties ({favProps.length})
          </h2>
          {favProps.length === 0 ? (
            <div className="mt-4 rounded-3xl border border-[#113222]/12 bg-white p-8 text-center">
              <p className="text-sm text-[#4D5C55]">
                You haven&apos;t saved any properties to your account yet.
              </p>
              <Link
                href="/properties"
                className="mt-4 inline-block rounded-full bg-[#113222] px-5 py-2 text-xs font-semibold text-[#F7F5EF]"
              >
                Explore Properties
              </Link>
            </div>
          ) : (
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              {favProps.map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[#113222]/12 bg-white p-6">
          <h2 className="font-display text-2xl font-bold text-[#113222]">
            Saved Searches ({searches.length})
          </h2>
          {searches.length === 0 ? (
            <p className="mt-2 text-sm text-[#4D5C55]">
              Use &ldquo;Save Search&rdquo; on any catalog filter bar to bookmark criteria.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {searches.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between rounded-2xl bg-[#F7F5EF] px-4 py-3 text-sm"
                >
                  <span className="font-semibold text-[#113222]">{s.label}</span>
                  <Link
                    href={s.queryString}
                    className="rounded-full bg-[#113222] px-3.5 py-1 text-xs font-semibold text-[#F7F5EF]"
                  >
                    Open Results
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AccountShell>
  );
}
