import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { properties, savedProperties, savedSearches } from "@/lib/db/schema";
import { getSessionFromRequest } from "@/lib/auth/session";
import { z } from "zod";

const toggleFavoriteSchema = z.object({
  propertyId: z.string().uuid(),
});

const saveSearchSchema = z.object({
  label: z.string().trim().min(2).max(80),
  queryString: z.string().trim().max(400),
});

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ savedProperties: [], savedSearches: [] });
  }

  const db = getDb();
  const favRows = await db
    .select({
      savedId: savedProperties.id,
      savedAt: savedProperties.createdAt,
      property: properties,
    })
    .from(savedProperties)
    .innerJoin(properties, eq(savedProperties.propertyId, properties.id))
    .where(eq(savedProperties.userId, session.id))
    .orderBy(desc(savedProperties.createdAt));

  const searchRows = await db
    .select()
    .from(savedSearches)
    .where(eq(savedSearches.userId, session.id))
    .orderBy(desc(savedSearches.createdAt));

  return NextResponse.json({
    savedProperties: favRows,
    savedSearches: searchRows,
  });
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const db = getDb();
  if (body.kind === "search") {
    const parsed = saveSearchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid search parameters" }, { status: 400 });
    }
    const [created] = await db
      .insert(savedSearches)
      .values({
        userId: session.id,
        label: parsed.data.label,
        queryString: parsed.data.queryString,
      })
      .returning();
    return NextResponse.json({ savedSearch: created }, { status: 201 });
  }

  const parsed = toggleFavoriteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid propertyId" }, { status: 400 });
  }

  const existing = await db
    .select()
    .from(savedProperties)
    .where(
      and(
        eq(savedProperties.userId, session.id),
        eq(savedProperties.propertyId, parsed.data.propertyId),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    await db
      .delete(savedProperties)
      .where(eq(savedProperties.id, existing[0].id));
    return NextResponse.json({ saved: false });
  }

  await db.insert(savedProperties).values({
    userId: session.id,
    propertyId: parsed.data.propertyId,
  });

  return NextResponse.json({ saved: true }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  const searchId = req.nextUrl.searchParams.get("searchId");
  if (!searchId) {
    return NextResponse.json({ error: "Missing searchId" }, { status: 400 });
  }
  const db = getDb();
  await db
    .delete(savedSearches)
    .where(and(eq(savedSearches.id, searchId), eq(savedSearches.userId, session.id)));
  return NextResponse.json({ ok: true });
}
