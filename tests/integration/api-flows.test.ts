import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";

// Load .env.local if present so integration tests exercise real Neon PostgreSQL
const envLocalPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  for (const line of fs.readFileSync(envLocalPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].trim().replace(/^"(.*)"$/, "$1");
    }
  }
}

import { getDb, isDatabaseConfigured } from "@/lib/db";
import { enquiries, properties, users, visits } from "@/lib/db/schema";
import { GET as healthGet } from "@/app/api/health/route";
import { POST as registerPost } from "@/app/api/auth/register/route";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { GET as overviewGet } from "@/app/api/admin/overview/route";
import { POST as submissionsPost } from "@/app/api/submissions/route";
import { GET as propertiesGet } from "@/app/api/properties/route";
import { PATCH as propertyPatch } from "@/app/api/properties/[slug]/route";
import { GET as enquiriesGet, POST as enquiriesPost } from "@/app/api/enquiries/route";
import { PATCH as enquiryPatch } from "@/app/api/enquiries/[id]/route";
import { POST as visitsPost } from "@/app/api/visits/route";
import { PATCH as visitPatch } from "@/app/api/visits/[id]/route";
import { GET as reportsGet } from "@/app/api/admin/reports/route";

function makeReq(
  url: string,
  options?: { method?: string; body?: unknown; token?: string },
): NextRequest {
  const headers = new Headers();
  if (options?.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  if (options?.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }
  return new NextRequest(new URL(url, "http://127.0.0.1:3000"), {
    method: options?.method || "GET",
    headers,
    body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

describe.skipIf(!isDatabaseConfigured())(
  "Database-backed API integration workflows",
  () => {
    const createdPropIds: string[] = [];
    const createdEnquiryIds: string[] = [];
    const createdVisitIds: string[] = [];
    const createdUserEmails: string[] = [];

    let adminToken = "";
    let customerToken = "";
    let existingPropId = "";

    beforeAll(async () => {
      const loginAdmin = await loginPost(
        makeReq("/api/auth/login", {
          method: "POST",
          body: {
            email: process.env.DEMO_SUPER_ADMIN_EMAIL || "admin@jageer.pk",
            password:
              process.env.DEMO_SUPER_ADMIN_PASSWORD || "ChangeMeAdmin!2026",
          },
        }),
      );
      const adminJson = (await loginAdmin.json()) as { token: string };
      adminToken = adminJson.token;

      const listRes = await propertiesGet(makeReq("/api/properties"));
      const listJson = (await listRes.json()) as { items: Array<{ id: string }> };
      existingPropId = listJson.items[0].id;
    });

    afterAll(async () => {
      const db = getDb();
      for (const vid of createdVisitIds) {
        await db.delete(visits).where(eq(visits.id, vid));
      }
      for (const eid of createdEnquiryIds) {
        await db.delete(enquiries).where(eq(enquiries.id, eid));
      }
      for (const pid of createdPropIds) {
        await db.delete(properties).where(eq(properties.id, pid));
      }
      for (const email of createdUserEmails) {
        await db.delete(users).where(eq(users.email, email));
      }
    });

    it("reports live PostgreSQL & media manifest readiness in /api/health", async () => {
      const res = await healthGet();
      const json = (await res.json()) as {
        ok: boolean;
        dbReachable: boolean;
        mediaManifestReady: boolean;
      };
      expect(res.status).toBe(200);
      expect(json.ok).toBe(true);
      expect(json.dbReachable).toBe(true);
      expect(json.mediaManifestReady).toBe(true);
    });

    it("registers customer with least privilege and blocks admin access", async () => {
      const uniqueEmail = `test-cust-${Date.now()}@example.com`;
      createdUserEmails.push(uniqueEmail);

      const regRes = await registerPost(
        makeReq("/api/auth/register", {
          method: "POST",
          body: {
            name: "Integration Customer",
            phone: "0300-1112233",
            email: uniqueEmail,
            password: "TestPassword!2026",
            role: "super_admin", // attempted privilege escalation must be ignored
          },
        }),
      );
      expect(regRes.status).toBe(201);
      const regJson = (await regRes.json()) as {
        user: { role: string };
        token: string;
      };
      expect(regJson.user.role).toBe("customer");
      customerToken = regJson.token;

      const unauthAdmin = await overviewGet(makeReq("/api/admin/overview"));
      expect(unauthAdmin.status).toBe(401);

      const forbiddenAdmin = await overviewGet(
        makeReq("/api/admin/overview", { token: customerToken }),
      );
      expect(forbiddenAdmin.status).toBe(403);
    });

    it("submits owner property as pending and publishes only after admin approval", async () => {
      const subRes = await submissionsPost(
        makeReq("/api/submissions", {
          method: "POST",
          body: {
            title: "Integration Test 10 Marla House",
            propertyType: "house",
            intent: "buy",
            city: "Lahore",
            locality: "Model Town",
            pricePkr: 55000000,
            areaValue: 10,
            areaUnit: "marla",
            bedrooms: 4,
            bathrooms: 4,
            description:
              "Integration test property submitted by owner for moderation queue verification.",
            ownerName: "Owner QA",
            ownerPhone: "0316-4467464",
          },
        }),
      );
      expect(subRes.status).toBe(201);
      const subJson = (await subRes.json()) as {
        submission: { id: string; listingCode: string; status: string };
      };
      expect(subJson.submission.status).toBe("pending");
      createdPropIds.push(subJson.submission.id);

      // Should NOT appear in public search while pending
      const beforeApprove = await propertiesGet(
        makeReq(`/api/properties?q=${subJson.submission.listingCode}`),
      );
      const beforeJson = (await beforeApprove.json()) as { items: unknown[] };
      expect(beforeJson.items.length).toBe(0);

      // Admin approves -> published
      const approveRes = await propertyPatch(
        makeReq(`/api/properties/${subJson.submission.id}`, {
          method: "PATCH",
          token: adminToken,
          body: { status: "published" },
        }),
        { params: Promise.resolve({ slug: subJson.submission.id }) },
      );
      expect(approveRes.status).toBe(200);

      const afterApprove = await propertiesGet(
        makeReq(`/api/properties?q=${subJson.submission.listingCode}`),
      );
      const afterJson = (await afterApprove.json()) as { items: unknown[] };
      expect(afterJson.items.length).toBe(1);
    });

    it("enforces customer isolation on enquiries and updates lead notes as admin", async () => {
      const createEnq = await enquiriesPost(
        makeReq("/api/enquiries", {
          method: "POST",
          token: customerToken,
          body: {
            propertyId: existingPropId,
            customerName: "Integration Customer",
            customerEmail: createdUserEmails[0],
            customerPhone: "0300-1112233",
            subject: "Integration Enquiry Isolation Check",
            message: "Testing that only the owning customer sees this enquiry.",
          },
        }),
      );
      expect(createEnq.status).toBe(201);
      const enqJson = (await createEnq.json()) as { enquiry: { id: string } };
      createdEnquiryIds.push(enqJson.enquiry.id);

      // Customer sees their own enquiry, NOT seeded admin/other-customer leads
      const custList = await enquiriesGet(
        makeReq("/api/enquiries", { token: customerToken }),
      );
      const custJson = (await custList.json()) as {
        items: Array<{ id: string; referenceCode: string }>;
      };
      expect(custJson.items.some((e) => e.id === enqJson.enquiry.id)).toBe(true);
      expect(custJson.items.some((e) => e.referenceCode === "ENQ-2026-0002")).toBe(
        false,
      );

      // Admin updates lead status + adds note
      const leadPatch = await enquiryPatch(
        makeReq(`/api/enquiries/${enqJson.enquiry.id}`, {
          method: "PATCH",
          token: adminToken,
          body: { leadStatus: "qualified", note: "Verified buyer budget in PKR." },
        }),
        { params: Promise.resolve({ id: enqJson.enquiry.id }) },
      );
      expect(leadPatch.status).toBe(200);
      const patched = (await leadPatch.json()) as {
        enquiry: { leadStatus: string; notes: Array<{ text: string }> };
      };
      expect(patched.enquiry.leadStatus).toBe("qualified");
      expect(
        patched.enquiry.notes.some((n) =>
          n.text.includes("Verified buyer budget"),
        ),
      ).toBe(true);
    });

    it("prevents conflicting confirmed viewing appointments on the same property slot", async () => {
      const slotDate = new Date(Date.now() + 86400_000 * 10);
      slotDate.setUTCHours(11, 0, 0, 0);

      const firstBook = await visitsPost(
        makeReq("/api/visits", {
          method: "POST",
          body: {
            propertyId: existingPropId,
            visitorName: "Visitor One",
            visitorPhone: "0311-1111111",
            visitorEmail: "v1@example.com",
            scheduledAt: slotDate.toISOString(),
          },
        }),
      );
      expect(firstBook.status).toBe(201);
      const v1 = (await firstBook.json()) as { visit: { id: string } };
      createdVisitIds.push(v1.visit.id);

      // Admin confirms first visit
      const confirmRes = await visitPatch(
        makeReq(`/api/visits/${v1.visit.id}`, {
          method: "PATCH",
          token: adminToken,
          body: { status: "confirmed" },
        }),
        { params: Promise.resolve({ id: v1.visit.id }) },
      );
      expect(confirmRes.status).toBe(200);

      // Second visitor trying to book same property + slot must get 409 Conflict
      const conflictBook = await visitsPost(
        makeReq("/api/visits", {
          method: "POST",
          body: {
            propertyId: existingPropId,
            visitorName: "Visitor Two",
            visitorPhone: "0322-2222222",
            visitorEmail: "v2@example.com",
            scheduledAt: slotDate.toISOString(),
          },
        }),
      );
      expect(conflictBook.status).toBe(409);
    });

    it("exports real CSV, XLSX, and PDF reports for authorized admins", async () => {
      for (const fmt of ["csv", "xlsx", "pdf"] as const) {
        const res = await reportsGet(
          makeReq(`/api/admin/reports?format=${fmt}`, { token: adminToken }),
        );
        expect(res.status).toBe(200);
        const buf = Buffer.from(await res.arrayBuffer());
        expect(buf.byteLength).toBeGreaterThan(100);
        if (fmt === "csv") {
          expect(buf.toString("utf8")).toContain("Category");
        } else if (fmt === "xlsx") {
          expect(buf.subarray(0, 2).toString("utf8")).toBe("PK");
        } else if (fmt === "pdf") {
          expect(buf.subarray(0, 5).toString("utf8")).toBe("%PDF-");
        }
      }
    });
  },
);
