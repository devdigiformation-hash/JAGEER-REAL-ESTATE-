export const USER_ROLES = [
  "super_admin",
  "agency_admin",
  "agent",
  "customer",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type AdminCapability =
  | "admin:access"
  | "properties:read_all"
  | "properties:write"
  | "properties:moderate"
  | "leads:read"
  | "leads:write"
  | "visits:read"
  | "visits:write"
  | "agents:manage"
  | "customers:read"
  | "reports:export"
  | "settings:manage"
  | "audit:read";

const ROLE_CAPABILITIES: Record<UserRole, readonly AdminCapability[]> = {
  super_admin: [
    "admin:access",
    "properties:read_all",
    "properties:write",
    "properties:moderate",
    "leads:read",
    "leads:write",
    "visits:read",
    "visits:write",
    "agents:manage",
    "customers:read",
    "reports:export",
    "settings:manage",
    "audit:read",
  ],
  agency_admin: [
    "admin:access",
    "properties:read_all",
    "properties:write",
    "properties:moderate",
    "leads:read",
    "leads:write",
    "visits:read",
    "visits:write",
    "agents:manage",
    "customers:read",
    "reports:export",
    "settings:manage",
    "audit:read",
  ],
  agent: [
    "admin:access",
    "properties:read_all",
    "properties:write",
    "leads:read",
    "leads:write",
    "visits:read",
    "visits:write",
    "reports:export",
  ],
  customer: [],
};

export function hasCapability(role: UserRole | null | undefined, cap: AdminCapability): boolean {
  if (!role) return false;
  return ROLE_CAPABILITIES[role]?.includes(cap) ?? false;
}

export function isStaffRole(role: UserRole | null | undefined): boolean {
  return role === "super_admin" || role === "agency_admin" || role === "agent";
}

export function canCustomerAccessRecord(
  actor: { id: string; role: UserRole; email?: string } | null | undefined,
  record: { userId?: string | null; customerEmail?: string | null; visitorEmail?: string | null },
): boolean {
  if (!actor) return false;
  if (isStaffRole(actor.role)) return true;
  if (record.userId && record.userId === actor.id) return true;
  if (actor.email) {
    const lower = actor.email.toLowerCase();
    if (record.customerEmail?.toLowerCase() === lower) return true;
    if (record.visitorEmail?.toLowerCase() === lower) return true;
  }
  return false;
}
