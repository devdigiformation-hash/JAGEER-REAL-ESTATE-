import { NextRequest, NextResponse } from "next/server";
import { eq, or } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { properties } from "@/lib/db/schema";
import { getPropertyBySlug } from "@/lib/db/queries";
import { getSessionFromRequest } from "@/lib/auth/session";
import { hasCapability } from "@/lib/domain/permissions";
import {
  isValidPropertyStatusTransition,
  type PropertyStatus,
} from "@/lib/domain/formatters";
import { adminPropertySchema } from "@/lib/domain/validation";
import { recordAuditLog } from "@/lib/db/audit";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const data = await getPropertyBySlug(slug);
  if (!data.property) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }
  return NextResponse.json(data);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasCapability(session.role, "properties:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const { slug } = await context.params;
  const db = getDb();
  const [existing] = await db
    .select()
    .from(properties)
    .where(UUID_RE.test(slug) ? or(eq(properties.id, slug), eq(properties.slug, slug)) : eq(properties.slug, slug))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const partialSchema = adminPropertySchema.partial();
  const parsed = partialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update fields" },
      { status: 400 },
    );
  }

  const updates = parsed.data;
  if (updates.status) {
    if (
      updates.status === "published" &&
      !hasCapability(session.role, "properties:moderate")
    ) {
      return NextResponse.json(
        { error: "Only agency admins can publish or moderate listings" },
        { status: 403 },
      );
    }
    if (
      !isValidPropertyStatusTransition(
        existing.status as PropertyStatus,
        updates.status,
      )
    ) {
      return NextResponse.json(
        { error: `Invalid status transition from ${existing.status} to ${updates.status}` },
        { status: 400 },
      );
    }
  }

  const [updated] = await db
    .update(properties)
    .set({
      ...updates,
      publishedAt:
        updates.status === "published" && !existing.publishedAt
          ? new Date()
          : existing.publishedAt,
      updatedAt: new Date(),
    })
    .where(eq(properties.id, existing.id))
    .returning();

  await recordAuditLog({
    actorUserId: session.id,
    actorEmail: session.email,
    actorRole: session.role,
    action: updates.status ? `property.status.${updates.status}` : "property.update",
    entityType: "property",
    entityId: existing.id,
    details: { listingCode: existing.listingCode, changes: Object.keys(updates) },
  });

  return NextResponse.json({ property: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasCapability(session.role, "properties:moderate")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const { slug } = await context.params;
  const db = getDb();
  const [existing] = await db
    .select()
    .from(properties)
    .where(UUID_RE.test(slug) ? or(eq(properties.id, slug), eq(properties.slug, slug)) : eq(properties.slug, slug))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }

  const [archived] = await db
    .update(properties)
    .set({ status: "archived", updatedAt: new Date() })
    .where(eq(properties.id, existing.id))
    .returning();

  await recordAuditLog({
    actorUserId: session.id,
    actorEmail: session.email,
    actorRole: session.role,
    action: "property.archive",
    entityType: "property",
    entityId: existing.id,
    details: { listingCode: existing.listingCode },
  });

  return NextResponse.json({ property: archived });
}
