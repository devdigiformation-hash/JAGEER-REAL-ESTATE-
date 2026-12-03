import { NextRequest, NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { agents } from "@/lib/db/schema";
import { getPublicAgents } from "@/lib/db/queries";
import { getSessionFromRequest } from "@/lib/auth/session";
import { hasCapability } from "@/lib/domain/permissions";
import { slugify } from "@/lib/domain/formatters";
import { recordAuditLog } from "@/lib/db/audit";
import { z } from "zod";
import crypto from "node:crypto";

const createAgentSchema = z.object({
  name: z.string().trim().min(2).max(80),
  roleTitle: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(60),
  phone: z.string().trim().min(7).max(25),
  email: z.string().trim().email(),
  bio: z.string().trim().min(10).max(600),
  languages: z.string().trim().default("English, Urdu"),
  isDemo: z.boolean().default(true),
});

export async function GET() {
  const items = await getPublicAgents();
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasCapability(session.role, "agents:manage")) {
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

  const parsed = createAgentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid agent details" },
      { status: 400 },
    );
  }

  const db = getDb();
  const slug = `${slugify(parsed.data.name)}-${crypto.randomBytes(2).toString("hex")}`;
  const [created] = await db
    .insert(agents)
    .values({
      ...parsed.data,
      slug,
      photoUrl: "/media/jageer/stills/agent-consulting.jpg",
    })
    .returning();

  await recordAuditLog({
    actorUserId: session.id,
    actorEmail: session.email,
    actorRole: session.role,
    action: "agent.create",
    entityType: "agent",
    entityId: created.id,
    details: { name: created.name, city: created.city },
  });

  return NextResponse.json({ agent: created }, { status: 201 });
}
