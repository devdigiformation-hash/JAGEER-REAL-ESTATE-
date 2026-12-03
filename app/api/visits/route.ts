import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, ne, or } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { properties, visits } from "@/lib/db/schema";
import { visitBookingSchema } from "@/lib/domain/validation";
import { getSessionFromRequest } from "@/lib/auth/session";
import { hasCapability } from "@/lib/domain/permissions";
import crypto from "node:crypto";

export function toSlotKey(date: Date): string {
  const copy = new Date(date);
  copy.setUTCMinutes(0, 0, 0);
  return copy.toISOString().slice(0, 13) + ":00";
}

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ items: [] });
  }

  const db = getDb();
  if (hasCapability(session.role, "visits:read")) {
    const rows = await db
      .select()
      .from(visits)
      .orderBy(desc(visits.scheduledAt));
    return NextResponse.json({ items: rows });
  }

  // Strict customer isolation
  const rows = await db
    .select()
    .from(visits)
    .where(
      or(
        eq(visits.userId, session.id),
        eq(visits.visitorEmail, session.email.toLowerCase()),
      ),
    )
    .orderBy(desc(visits.scheduledAt));

  return NextResponse.json({ items: rows });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = visitBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid booking details" },
      { status: 400 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is temporarily unavailable" },
      { status: 503 },
    );
  }

  const scheduledDate = new Date(parsed.data.scheduledAt);
  if (scheduledDate.getTime() < Date.now() - 60_000) {
    return NextResponse.json(
      { error: "Please select a future viewing date and time" },
      { status: 400 },
    );
  }

  const session = getSessionFromRequest(req);
  const db = getDb();

  const [prop] = await db
    .select()
    .from(properties)
    .where(eq(properties.id, parsed.data.propertyId))
    .limit(1);

  if (!prop) {
    return NextResponse.json(
      { error: "Selected property could not be found" },
      { status: 404 },
    );
  }

  const slotKey = toSlotKey(scheduledDate);

  // Prevent conflicting confirmed appointments in the same hour slot for this property
  const conflicts = await db
    .select({ id: visits.id, referenceCode: visits.referenceCode })
    .from(visits)
    .where(
      and(
        eq(visits.propertyId, prop.id),
        eq(visits.slotKey, slotKey),
        eq(visits.status, "confirmed"),
      ),
    )
    .limit(1);

  if (conflicts.length > 0) {
    return NextResponse.json(
      {
        error:
          "That viewing hour already has a confirmed appointment. Please choose another time slot.",
      },
      { status: 409 },
    );
  }

  // Prevent duplicate identical request from the same email for the same slot
  const selfDuplicate = await db
    .select({ id: visits.id, referenceCode: visits.referenceCode })
    .from(visits)
    .where(
      and(
        eq(visits.propertyId, prop.id),
        eq(visits.slotKey, slotKey),
        eq(visits.visitorEmail, parsed.data.visitorEmail.toLowerCase()),
        ne(visits.status, "cancelled"),
      ),
    )
    .limit(1);

  if (selfDuplicate.length > 0) {
    return NextResponse.json(
      {
        error: `You already have an appointment request for this slot (Ref: ${selfDuplicate[0].referenceCode}).`,
      },
      { status: 409 },
    );
  }

  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  const referenceCode = `VST-${suffix}`;

  const [created] = await db
    .insert(visits)
    .values({
      referenceCode,
      userId: session?.id ?? null,
      propertyId: prop.id,
      agentId: prop.agentId,
      visitorName: parsed.data.visitorName,
      visitorPhone: parsed.data.visitorPhone,
      visitorEmail: parsed.data.visitorEmail.toLowerCase(),
      scheduledAt: scheduledDate,
      slotKey,
      status: "requested",
      notes: parsed.data.notes ?? null,
    })
    .returning();

  return NextResponse.json(
    {
      visit: created,
      message: `Viewing request ${created.referenceCode} received. An advisor will confirm availability before finalizing.`,
    },
    { status: 201 },
  );
}
