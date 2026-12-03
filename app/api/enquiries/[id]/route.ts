import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { enquiries } from "@/lib/db/schema";
import { leadUpdateSchema } from "@/lib/domain/validation";
import { getSessionFromRequest } from "@/lib/auth/session";
import { hasCapability } from "@/lib/domain/permissions";
import { recordAuditLog } from "@/lib/db/audit";
import crypto from "node:crypto";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasCapability(session.role, "leads:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = leadUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid lead update" },
      { status: 400 },
    );
  }

  const db = getDb();
  const [existing] = await db
    .select()
    .from(enquiries)
    .where(eq(enquiries.id, id))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }

  const nextNotes = [...(existing.notes ?? [])];
  if (parsed.data.note) {
    nextNotes.push({
      id: crypto.randomUUID(),
      author: session.name,
      text: parsed.data.note,
      createdAt: new Date().toISOString(),
      status: parsed.data.leadStatus ?? existing.leadStatus,
    });
  } else if (
    parsed.data.leadStatus &&
    parsed.data.leadStatus !== existing.leadStatus
  ) {
    nextNotes.push({
      id: crypto.randomUUID(),
      author: session.name,
      text: `Status changed from ${existing.leadStatus} to ${parsed.data.leadStatus}`,
      createdAt: new Date().toISOString(),
      status: parsed.data.leadStatus,
    });
  }

  const [updated] = await db
    .update(enquiries)
    .set({
      leadStatus: parsed.data.leadStatus ?? existing.leadStatus,
      assignedAgentId:
        parsed.data.assignedAgentId !== undefined
          ? parsed.data.assignedAgentId
          : existing.assignedAgentId,
      notes: nextNotes,
      updatedAt: new Date(),
    })
    .where(eq(enquiries.id, id))
    .returning();

  await recordAuditLog({
    actorUserId: session.id,
    actorEmail: session.email,
    actorRole: session.role,
    action: "lead.update",
    entityType: "enquiry",
    entityId: id,
    details: {
      referenceCode: existing.referenceCode,
      leadStatus: updated.leadStatus,
      assignedAgentId: updated.assignedAgentId,
    },
  });

  return NextResponse.json({ enquiry: updated });
}
