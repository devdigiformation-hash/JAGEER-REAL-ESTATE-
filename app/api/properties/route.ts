import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { properties } from "@/lib/db/schema";
import { getSessionFromRequest } from "@/lib/auth/session";
import { hasCapability } from "@/lib/domain/permissions";
import { parsePropertyFilters, slugify } from "@/lib/domain/formatters";
import { queryPublicProperties } from "@/lib/db/queries";
import { adminPropertySchema } from "@/lib/domain/validation";
import { recordAuditLog } from "@/lib/db/audit";
import crypto from "node:crypto";

export async function GET(req: NextRequest) {
  const scope = req.nextUrl.searchParams.get("scope");
  if (scope === "admin") {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!hasCapability(session.role, "properties:read_all")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ items: [], total: 0 });
    }
    const db = getDb();
    const statusFilter = req.nextUrl.searchParams.get("status");
    const rows = statusFilter
      ? await db
          .select()
          .from(properties)
          .where(eq(properties.status, statusFilter))
          .orderBy(desc(properties.updatedAt))
      : await db.select().from(properties).orderBy(desc(properties.updatedAt));
    return NextResponse.json({ items: rows, total: rows.length });
  }

  const filters = parsePropertyFilters(req.nextUrl.searchParams);
  const result = await queryPublicProperties(filters);
  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminPropertySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid property fields" },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  const listingCode = `JGR-${suffix}`;
  const slug = `${slugify(data.title)}-${suffix.toLowerCase()}`;

  const db = getDb();
  const [created] = await db
    .insert(properties)
    .values({
      ...data,
      listingCode,
      slug,
      gallery:
        data.gallery.length > 0
          ? data.gallery
          : ["/media/jageer/stills/house-exterior.jpg"],
      publishedAt: data.status === "published" ? new Date() : null,
      submittedByUserId: session.id,
    })
    .returning();

  await recordAuditLog({
    actorUserId: session.id,
    actorEmail: session.email,
    actorRole: session.role,
    action: "property.create",
    entityType: "property",
    entityId: created.id,
    details: { listingCode, title: created.title, status: created.status },
  });

  return NextResponse.json({ property: created }, { status: 201 });
}
