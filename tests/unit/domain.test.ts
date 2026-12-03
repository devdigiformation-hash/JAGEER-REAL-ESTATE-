import { describe, expect, it } from "vitest";
import {
  formatArea,
  formatPkr,
  isValidPropertyStatusTransition,
  parsePropertyFilters,
  progressToFrameIndex,
  serializePropertyFilters,
  slugify,
} from "@/lib/domain/formatters";
import {
  canCustomerAccessRecord,
  hasCapability,
  isStaffRole,
} from "@/lib/domain/permissions";
import {
  enquirySchema,
  ownerSubmissionSchema,
  visitBookingSchema,
} from "@/lib/domain/validation";
import { buildWhatsAppUrl } from "@/lib/constants/brand";
import {
  createSessionToken,
  hashPassword,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth/session";

describe("formatters & progress mapping", () => {
  it("formats PKR prices accurately across lakh and crore scales", () => {
    expect(formatPkr(92500000)).toBe("PKR 9.25 Crore");
    expect(formatPkr(420000, "monthly")).toBe("PKR 4.20 Lakh / month");
    expect(formatPkr(85000, "yearly")).toBe("PKR 85,000 / year");
  });

  it("formats area units explicitly without cross-unit guessing", () => {
    expect(formatArea(1, "kanal")).toBe("1 Kanal");
    expect(formatArea(10, "marla")).toBe("10 Marla");
    expect(formatArea(2450, "sqft")).toBe("2,450 sq ft");
  });

  it("maps scroll progress 0/25/50/75/100 deterministically to 240 frames", () => {
    expect(progressToFrameIndex(-0.5, 240)).toBe(1);
    expect(progressToFrameIndex(0, 240)).toBe(1);
    expect(progressToFrameIndex(0.25, 240)).toBe(61);
    expect(progressToFrameIndex(0.5, 240)).toBe(121);
    expect(progressToFrameIndex(0.75, 240)).toBe(180);
    expect(progressToFrameIndex(1, 240)).toBe(240);
    expect(progressToFrameIndex(1.8, 240)).toBe(240);
  });

  it("roundtrips filter serialization and parsing cleanly", () => {
    const qs = serializePropertyFilters({
      city: "Lahore",
      intent: "buy",
      type: "house",
      minPrice: 20000000,
      verifiedOnly: true,
      sort: "price_asc",
      page: 2,
    });
    const parsed = parsePropertyFilters(new URLSearchParams(qs));
    expect(parsed.city).toBe("Lahore");
    expect(parsed.intent).toBe("buy");
    expect(parsed.type).toBe("house");
    expect(parsed.minPrice).toBe(20000000);
    expect(parsed.verifiedOnly).toBe(true);
    expect(parsed.sort).toBe("price_asc");
    expect(parsed.page).toBe(2);
  });

  it("enforces property status transition rules", () => {
    expect(isValidPropertyStatusTransition("pending", "published")).toBe(true);
    expect(isValidPropertyStatusTransition("published", "reserved")).toBe(true);
    expect(isValidPropertyStatusTransition("archived", "sold")).toBe(false);
  });

  it("slugifies titles safely", () => {
    expect(slugify("1 Kanal DHA Phase 6 House!")).toBe("1-kanal-dha-phase-6-house");
  });
});

describe("RBAC permissions & customer data isolation", () => {
  it("grants admin capabilities by role", () => {
    expect(isStaffRole("super_admin")).toBe(true);
    expect(isStaffRole("agent")).toBe(true);
    expect(isStaffRole("customer")).toBe(false);

    expect(hasCapability("super_admin", "settings:manage")).toBe(true);
    expect(hasCapability("agent", "settings:manage")).toBe(false);
    expect(hasCapability("agent", "leads:write")).toBe(true);
    expect(hasCapability("customer", "admin:access")).toBe(false);
  });

  it("prevents customers from reading another customer's records", () => {
    const customer = { id: "u1", role: "customer" as const, email: "a@example.com" };
    expect(canCustomerAccessRecord(customer, { userId: "u1" })).toBe(true);
    expect(canCustomerAccessRecord(customer, { userId: "u2", customerEmail: "b@example.com" })).toBe(false);
  });
});

describe("validation, WhatsApp links, and auth crypto", () => {
  it("validates enquiry, visit, and owner submission schemas", () => {
    expect(
      enquirySchema.safeParse({
        customerName: "Ali",
        customerEmail: "ali@example.com",
        customerPhone: "0316-4467464",
        subject: "Question",
        message: "Please share viewing details for this property.",
      }).success,
    ).toBe(true);

    expect(
      visitBookingSchema.safeParse({
        propertyId: "550e8400-e29b-41d4-a716-446655440000",
        visitorName: "Bilal",
        visitorPhone: "03001234567",
        visitorEmail: "bilal@example.com",
        scheduledAt: new Date(Date.now() + 86400_000).toISOString(),
      }).success,
    ).toBe(true);

    expect(
      ownerSubmissionSchema.safeParse({
        title: "5 Marla House",
        propertyType: "house",
        intent: "buy",
        city: "Lahore",
        locality: "Johar Town",
        pricePkr: 24000000,
        areaValue: 5,
        areaUnit: "marla",
        description: "Modern double-story house ready for agency review.",
        ownerName: "Owner Demo",
        ownerPhone: "0316-4467464",
      }).success,
    ).toBe(true);
  });

  it("constructs WhatsApp URLs with listing ref and fallback option", () => {
    const primary = buildWhatsAppUrl({
      listingTitle: "1 Kanal House",
      listingCode: "JGR-1001",
      city: "Lahore",
    });
    expect(primary).toContain("https://wa.me/digiformationltd?text=");
    expect(primary).toContain("JGR-1001");

    const fallback = buildWhatsAppUrl({ usePhoneFallback: true });
    expect(fallback).toContain("https://wa.me/923164467464?text=");
  });

  it("hashes passwords and verifies signed session tokens securely", () => {
    const hash = hashPassword("StrongPass!2026");
    expect(verifyPassword("StrongPass!2026", hash)).toBe(true);
    expect(verifyPassword("WrongPass", hash)).toBe(false);

    const token = createSessionToken({
      id: "user-123",
      email: "client@jageer.pk",
      name: "Client",
      role: "customer",
    });
    const decoded = verifySessionToken(token);
    expect(decoded?.id).toBe("user-123");
    expect(decoded?.role).toBe("customer");
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
  });
});
