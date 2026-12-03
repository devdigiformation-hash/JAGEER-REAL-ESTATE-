import { getDb, isDatabaseConfigured } from "./index";
import { auditLogs } from "./schema";
import type { UserRole } from "@/lib/domain/permissions";

export async function recordAuditLog(params: {
  actorUserId?: string | null;
  actorEmail: string;
  actorRole: UserRole | string;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown>;
}) {
  if (!isDatabaseConfigured()) return;
  try {
    const db = getDb();
    await db.insert(auditLogs).values({
      actorUserId: params.actorUserId ?? null,
      actorEmail: params.actorEmail,
      actorRole: params.actorRole,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      details: params.details ?? {},
    });
  } catch (err) {
    console.error("Failed to record audit log:", err);
  }
}
