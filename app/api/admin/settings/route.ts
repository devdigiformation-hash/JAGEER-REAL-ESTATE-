import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import { getSiteSettings } from "@/lib/db/queries";
import { getSessionFromRequest } from "@/lib/auth/session";
import { hasCapability } from "@/lib/domain/permissions";
import { settingsUpdateSchema } from "@/lib/domain/validation";
import { recordAuditLog } from "@/lib/db/audit";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session || !hasCapability(session.role, "admin:access")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasCapability(session.role, "settings:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = settingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings fields" },
      { status: 400 },
    );
  }

  const db = getDb();
  const [existing] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, 1))
    .limit(1);

  const [updated] = existing
    ? await db
        .update(siteSettings)
        .set({ ...parsed.data, updatedAt: new Date() })
        .where(eq(siteSettings.id, 1))
        .returning()
    : await db
        .insert(siteSettings)
        .values({ id: 1, ...parsed.data })
        .returning();

  await recordAuditLog({
    actorUserId: session.id,
    actorEmail: session.email,
    actorRole: session.role,
    action: "settings.update",
    entityType: "site_settings",
    entityId: "1",
    details: { officeAddress: updated.officeAddress, isConceptMode: updated.isConceptMode },
  });

  revalidateTag("site-settings");

  return NextResponse.json({ settings: updated });
}
