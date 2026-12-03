import { redirect } from "next/navigation";
import { getCurrentSession, type SessionPayload } from "./session";
import { isStaffRole } from "@/lib/domain/permissions";

export async function requireStaffPageSession(
  redirectPath = "/admin",
): Promise<SessionPayload> {
  const session = await getCurrentSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(redirectPath)}`);
  }
  if (!isStaffRole(session.role)) {
    redirect("/account");
  }
  return session;
}
