import { NextRequest, NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { visits } from "@/lib/db/schema";
import { visitUpdateSchema } from "@/lib/domain/validation";
import { getSessionFromRequest } from "@/lib/auth/session";
import { canCustomerAccessRecord, hasCapability } from "@/lib/domain/permissions";
import { recordAuditLog } from "@/lib/db/audit";
import { toSlotKey } from "../route";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  const db = getDb();
  const [existing] = await db
    .select()
    .from(visits)
    .where(eq(visits.id, id))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Visit not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = visitUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid visit update" },
      { status: 400 },
    );
  }

  const isStaff = hasCapability(session.role, "visits:write");
  if (!isStaff) {
    // Customers can only cancel their own visit
    const ownsVisit = canCustomerAccessRecord(session, existing);
    if (!ownsVisit || parsed.data.status !== "cancelled") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const nextScheduledAt = parsed.data.scheduledAt
    ? new Date(parsed.data.scheduledAt)
    : existing.scheduledAt;
  const nextSlotKey = toSlotKey(nextScheduledAt);
  const nextStatus = parsed.data.status ?? existing.status;

  if (nextStatus === "confirmed") {
    const conflicts = await db
      .select({ id: visits.id })
      .from(visits)
      .where(
        and(
          eq(visits.propertyId, existing.propertyId),
          eq(visits.slotKey, nextSlotKey),
          eq(visits.status, "confirmed"),
          ne(visits.id, existing.id),
        ),
      )
      .limit(1);
    if (conflicts.length > 0) {
      return NextResponse.json(
        { error: "Another confirmed viewing already exists for this property slot." },
        { status: 409 },
      );
    }
  }

  const [updated] = await db
    .update(visits)
    .set({
      status: nextStatus,
      scheduledAt: nextScheduledAt,
      slotKey: nextSlotKey,
      agentId:
        parsed.data.agentId !== undefined ? parsed.data.agentId : existing.agentId,
      notes: parsed.data.notes !== undefined ? parsed.data.notes : existing.notes,
      updatedAt: new Date(),
    })
    .where(eq(visits.id, id))
    .returning();

  await recordAuditLog({
    actorUserId: session.id,
    actorEmail: session.email,
    actorRole: session.role,
    action: `visit.${nextStatus}`,
    entityType: "visit",
    entityId: id,
    details: { referenceCode: existing.referenceCode, slotKey: nextSlotKey },
  });

  return NextResponse.json({ visit: updated });
}
