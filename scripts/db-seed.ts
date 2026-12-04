import { eq } from "drizzle-orm";
import { getDb } from "../lib/db";
import {
  agents,
  auditLogs,
  enquiries,
  properties,
  savedProperties,
  siteSettings,
  users,
  visits,
} from "../lib/db/schema";
import { hashPassword } from "../lib/auth/session";
import {
  SEED_AGENTS,
  SEED_ENQUIRY_NOTES,
  SEED_PROPERTIES,
} from "../lib/db/seed-data";
import { BRAND } from "../lib/constants/brand";
import { initializeSchema } from "./db-init";

export async function seedDatabase() {
  await initializeSchema();
  const db = getDb();

  const adminEmail = process.env.DEMO_SUPER_ADMIN_EMAIL || "admin@jageer.pk";
  const adminPassword = process.env.DEMO_SUPER_ADMIN_PASSWORD || "ChangeMeAdmin!2026";
  const agentEmail = process.env.DEMO_AGENT_EMAIL || "advisor@jageer.pk";
  const agentPassword = process.env.DEMO_AGENT_PASSWORD || "ChangeMeAdvisor!2026";
  const clientEmail = process.env.DEMO_CUSTOMER_EMAIL || "client@jageer.pk";
  const clientPassword = process.env.DEMO_CUSTOMER_PASSWORD || "ChangeMeClient!2026";

  // 1. Site settings singleton
  await db
    .insert(siteSettings)
    .values({
      id: 1,
      agencyName: BRAND.name,
      phone: BRAND.contact.phoneDisplay,
      whatsappUrl: BRAND.contact.whatsappPrimaryBase,
      whatsappFallbackUrl: BRAND.contact.whatsappFallbackBase,
      email: BRAND.contact.email,
      officeAddress: BRAND.contact.officeAddressDefault,
      isConceptMode: true,
    })
    .onConflictDoNothing();

  // 2. Demo users
  const upsertUser = async (
    email: string,
    name: string,
    phone: string,
    password: string,
    role: "super_admin" | "agent" | "customer",
  ) => {
    const existing = await db.select().from(users).where(eq(users.email, email));
    if (existing.length > 0) return existing[0];
    const [created] = await db
      .insert(users)
      .values({
        email,
        name,
        phone,
        passwordHash: hashPassword(password),
        role,
      })
      .returning();
    return created;
  };

  const adminUser = await upsertUser(
    adminEmail,
    "Jageer Agency Operator",
    "0316-4467464",
    adminPassword,
    "super_admin",
  );
  const advisorUser = await upsertUser(
    agentEmail,
    "Hamza Tariq (Demo Advisor)",
    "0316-4467464",
    agentPassword,
    "agent",
  );
  const customerUser = await upsertUser(
    clientEmail,
    "Usman Ali (Demo Client)",
    "0300-5550199",
    clientPassword,
    "customer",
  );

  // 3. Demo agents
  const agentIdBySlug = new Map<string, string>();
  for (const ag of SEED_AGENTS) {
    const existing = await db.select().from(agents).where(eq(agents.slug, ag.slug));
    if (existing.length > 0) {
      agentIdBySlug.set(ag.slug, existing[0].id);
    } else {
      const [inserted] = await db
        .insert(agents)
        .values({
          ...ag,
          userId: ag.slug === "hamza-tariq-demo" ? advisorUser.id : null,
        })
        .returning();
      agentIdBySlug.set(ag.slug, inserted.id);
    }
  }

  // 4. Demo properties (upsert so refreshed media galleries & titles sync to DB)
  const propertyIds: string[] = [];
  for (const prop of SEED_PROPERTIES) {
    const { agentSlug, ...rest } = prop;
    const existing = await db
      .select()
      .from(properties)
      .where(eq(properties.slug, prop.slug));
    if (existing.length > 0) {
      const [updated] = await db
        .update(properties)
        .set({
          title: rest.title,
          description: rest.description,
          locality: rest.locality,
          pricePkr: rest.pricePkr,
          areaValue: rest.areaValue,
          areaUnit: rest.areaUnit,
          coveredAreaSqft: rest.coveredAreaSqft,
          bedrooms: rest.bedrooms,
          bathrooms: rest.bathrooms,
          parkingSpaces: rest.parkingSpaces,
          amenities: rest.amenities,
          gallery: rest.gallery,
          isFeatured: rest.isFeatured,
          updatedAt: new Date(),
        })
        .where(eq(properties.id, existing[0].id))
        .returning();
      propertyIds.push(updated.id);
    } else {
      const [inserted] = await db
        .insert(properties)
        .values({
          ...rest,
          agentId: agentIdBySlug.get(agentSlug) ?? null,
          publishedAt: prop.status === "published" ? new Date() : null,
        })
        .returning();
      propertyIds.push(inserted.id);
    }
  }

  // 5. Initial customer saved favorite + enquiry + visit (idempotent)
  if (propertyIds.length > 0) {
    await db
      .insert(savedProperties)
      .values({
        userId: customerUser.id,
        propertyId: propertyIds[0],
      })
      .onConflictDoNothing();

    const existingEnq = await db
      .select()
      .from(enquiries)
      .where(eq(enquiries.referenceCode, "ENQ-2026-0001"));
    if (existingEnq.length === 0) {
      await db.insert(enquiries).values([
        {
          referenceCode: "ENQ-2026-0001",
          userId: customerUser.id,
          propertyId: propertyIds[0],
          assignedAgentId: agentIdBySlug.get("hamza-tariq-demo") ?? null,
          customerName: customerUser.name,
          customerEmail: customerUser.email,
          customerPhone: customerUser.phone,
          subject: "Viewing availability for 1 Kanal Modern Stone Residence",
          message:
            "Assalam-o-Alaikum, please confirm weekend viewing slots and documentation overview for JGR-1001.",
          source: "property_page",
          leadStatus: "qualified",
          notes: SEED_ENQUIRY_NOTES,
        },
        {
          referenceCode: "ENQ-2026-0002",
          userId: null,
          propertyId: propertyIds[4] ?? propertyIds[0],
          assignedAgentId: agentIdBySlug.get("bilal-mehmood-demo") ?? null,
          customerName: "Zainab Enterprises (Demo Lead)",
          customerEmail: "leasing-demo@example.pk",
          customerPhone: "0321-5550144",
          subject: "Corporate office floor enquiry — Islamabad",
          message:
            "Illustrative corporate workspace lead requesting seating capacity and lease terms.",
          source: "web",
          leadStatus: "new",
          notes: SEED_ENQUIRY_NOTES,
        },
      ]);
    }

    const existingVisit = await db
      .select()
      .from(visits)
      .where(eq(visits.referenceCode, "VST-2026-0001"));
    if (existingVisit.length === 0) {
      const targetDate = new Date(Date.now() + 1000 * 60 * 60 * 48);
      targetDate.setMinutes(0, 0, 0);
      targetDate.setHours(14);
      const slotKey = targetDate.toISOString().slice(0, 13) + ":00";
      await db.insert(visits).values({
        referenceCode: "VST-2026-0001",
        userId: customerUser.id,
        propertyId: propertyIds[0],
        agentId: agentIdBySlug.get("hamza-tariq-demo") ?? null,
        visitorName: customerUser.name,
        visitorPhone: customerUser.phone,
        visitorEmail: customerUser.email,
        scheduledAt: targetDate,
        slotKey,
        status: "confirmed",
        notes: "Illustrative afternoon site tour.",
      });
    }
  }

  // 6. Audit seed entry if empty
  const existingAudit = await db.select().from(auditLogs).limit(1);
  if (existingAudit.length === 0) {
    await db.insert(auditLogs).values({
      actorUserId: adminUser.id,
      actorEmail: adminUser.email,
      actorRole: adminUser.role,
      action: "system.seed",
      entityType: "database",
      entityId: "initial-seed",
      details: { note: "Initialized Jageer Real Estate concept database" },
    });
  }
}

if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log("Database seeded successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Failed to seed database:", err);
      process.exit(1);
    });
}
