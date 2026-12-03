import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, gte, or } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { enquiries, properties } from "@/lib/db/schema";
import { enquirySchema } from "@/lib/domain/validation";
import { getSessionFromRequest } from "@/lib/auth/session";
import { hasCapability } from "@/lib/domain/permissions";
import crypto from "node:crypto";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ items: [] });
  }

  const db = getDb();
  if (hasCapability(session.role, "leads:read")) {
    const statusFilter = req.nextUrl.searchParams.get("status");
    const rows = statusFilter
      ? await db
          .select()
          .from(enquiries)
          .where(eq(enquiries.leadStatus, statusFilter))
          .orderBy(desc(enquiries.createdAt))
      : await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
    return NextResponse.json({ items: rows });
  }

  // Strict customer isolation: return ONLY records belonging to this authenticated customer
  const rows = await db
    .select()
    .from(enquiries)
    .where(
      or(
        eq(enquiries.userId, session.id),
        eq(enquiries.customerEmail, session.email.toLowerCase()),
      ),
    )
    .orderBy(desc(enquiries.createdAt));

  return NextResponse.json({ items: rows });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid enquiry form fields" },
      { status: 400 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is temporarily unavailable" },
      { status: 503 },
    );
  }

  const session = getSessionFromRequest(req);
  const data = parsed.data;
  const db = getDb();

  // Duplicate submission guard within last 2 minutes
  const twoMinsAgo = new Date(Date.now() - 120 * 1000);
  const dupes = await db
    .select({ id: enquiries.id, referenceCode: enquiries.referenceCode })
    .from(enquiries)
    .where(
      and(
        eq(enquiries.customerEmail, data.customerEmail.toLowerCase()),
        eq(enquiries.subject, data.subject),
        gte(enquiries.createdAt, twoMinsAgo),
      ),
    )
    .limit(1);

  if (dupes.length > 0) {
    return NextResponse.json(
      {
        error: `This enquiry was already submitted recently (Ref: ${dupes[0].referenceCode}).`,
      },
      { status: 409 },
    );
  }

  let assignedAgentId: string | null = null;
  if (data.propertyId) {
    const [prop] = await db
      .select({ agentId: properties.agentId })
      .from(properties)
      .where(eq(properties.id, data.propertyId))
      .limit(1);
    assignedAgentId = prop?.agentId ?? null;
  }

  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  const referenceCode = `ENQ-${suffix}`;

  const [created] = await db
    .insert(enquiries)
    .values({
      referenceCode,
      userId: session?.id ?? null,
      propertyId: data.propertyId ?? null,
      assignedAgentId,
      customerName: data.customerName,
      customerEmail: data.customerEmail.toLowerCase(),
      customerPhone: data.customerPhone,
      subject: data.subject,
      message: data.message,
      source: data.source ?? (data.propertyId ? "property_page" : "web"),
      leadStatus: "new",
      notes: [
        {
          id: crypto.randomUUID(),
          author: "Web Enquiry",
          text: "Enquiry recorded. Email delivery requires SMTP configuration; advisors track all leads in the operations dashboard.",
          createdAt: new Date().toISOString(),
          status: "new",
        },
      ],
    })
    .returning();

  return NextResponse.json(
    {
      enquiry: created,
      emailDispatched: Boolean(process.env.SMTP_HOST),
      message: `Enquiry recorded under reference ${created.referenceCode}.`,
    },
    { status: 201 },
  );
}
