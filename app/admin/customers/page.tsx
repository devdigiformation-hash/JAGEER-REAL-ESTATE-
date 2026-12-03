import { desc, eq } from "drizzle-orm";
import { requireStaffPageSession } from "@/lib/auth/guards";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { hasCapability } from "@/lib/domain/permissions";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const session = await requireStaffPageSession("/admin/customers");
  const allowed = hasCapability(session.role, "customers:read");
  const customers =
    allowed && isDatabaseConfigured()
      ? await getDb()
          .select({
            id: users.id,
            name: users.name,
            email: users.email,
            phone: users.phone,
            createdAt: users.createdAt,
          })
          .from(users)
          .where(eq(users.role, "customer"))
          .orderBy(desc(users.createdAt))
      : [];

  return (
    <AdminShell
      userName={session.name}
      userRole={session.role}
      title="Registered Customers"
      subtitle="Customer directory protected by least-privilege RBAC."
    >
      {!allowed ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Your role ({session.role}) does not have permission to view the full customer directory.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-[#113222]/12 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#113222] text-xs uppercase text-[#F7F5EF]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#113222]/10">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-semibold text-[#113222]">{c.name}</td>
                  <td className="px-4 py-3">{c.email}</td>
                  <td className="px-4 py-3">{c.phone}</td>
                  <td className="px-4 py-3 text-xs text-[#4D5C55]">
                    {new Date(c.createdAt).toLocaleDateString("en-PK")}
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
