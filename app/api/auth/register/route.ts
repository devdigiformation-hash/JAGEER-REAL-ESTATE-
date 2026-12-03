import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { registerSchema } from "@/lib/domain/validation";
import {
  createSessionToken,
  hashPassword,
  SESSION_COOKIE_NAME,
} from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/db/audit";

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured for registration." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid registration details" },
      { status: 400 },
    );
  }

  const email = parsed.data.email.toLowerCase();
  const db = getDb();
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 },
    );
  }

  // Always enforce least-privilege customer role on public registration
  const [created] = await db
    .insert(users)
    .values({
      name: parsed.data.name,
      email,
      phone: parsed.data.phone,
      passwordHash: hashPassword(parsed.data.password),
      role: "customer",
    })
    .returning();

  await recordAuditLog({
    actorUserId: created.id,
    actorEmail: created.email,
    actorRole: "customer",
    action: "user.register",
    entityType: "user",
    entityId: created.id,
    details: { name: created.name },
  });

  const token = createSessionToken({
    id: created.id,
    email: created.email,
    name: created.name,
    role: "customer",
  });

  const res = NextResponse.json(
    {
      user: {
        id: created.id,
        name: created.name,
        email: created.email,
        phone: created.phone,
        role: "customer",
      },
      token,
    },
    { status: 201 },
  );

  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}
