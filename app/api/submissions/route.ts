import { NextRequest, NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { enquiries, properties } from "@/lib/db/schema";
import { ownerSubmissionSchema } from "@/lib/domain/validation";
import { getSessionFromRequest } from "@/lib/auth/session";
import { slugify } from "@/lib/domain/formatters";
import { recordAuditLog } from "@/lib/db/audit";
import crypto from "node:crypto";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = ownerSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check all property fields" },
      { status: 400 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not connected yet; please try again shortly." },
      { status: 503 },
    );
  }

  const session = getSessionFromRequest(req);
  const data = parsed.data;
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  const listingCode = `SUB-${suffix}`;
  const slug = `${slugify(data.title)}-${suffix.toLowerCase()}`;

  const defaultGallery =
    data.propertyType === "plot"
      ? ["/media/jageer/illustrations/plot-1kanal.svg"]
      : data.propertyType === "commercial" ||
          data.propertyType === "office" ||
          data.propertyType === "shop"
        ? ["/media/jageer/illustrations/commercial-office.svg"]
        : ["/media/jageer/stills/house-exterior.jpg"];

  const db = getDb();
  const [created] = await db
    .insert(properties)
    .values({
      listingCode,
      slug,
      title: data.title,
      propertyType: data.propertyType,
      intent: data.intent,
      status: "pending", // Always requires admin approval before public publishing
      description: data.description,
      city: data.city,
      locality: data.locality,
      pricePkr: data.pricePkr,
      rentalPeriod: data.intent === "rent" ? data.rentalPeriod || "monthly" : null,
      isNegotiable: true,
      areaValue: data.areaValue,
      areaUnit: data.areaUnit,
      bedrooms: data.bedrooms,
      bathrooms: data.bathrooms,
      gallery: data.gallery?.length ? data.gallery : defaultGallery,
      verificationStatus: "unverified",
      isDemo: false,
      isFeatured: false,
      submittedByUserId: session?.id ?? null,
      ownerName: data.ownerName,
      ownerPhone: data.ownerPhone,
      moderationNotes: "Awaiting agency moderation review.",
    })
    .returning();

  const refCode = `ENQ-${suffix}`;
  await db.insert(enquiries).values({
    referenceCode: refCode,
    userId: session?.id ?? null,
    propertyId: created.id,
    customerName: data.ownerName,
    customerEmail: session?.email ?? "owner-submission@jageer.pk",
    customerPhone: data.ownerPhone,
    subject: `Owner Listing Submission: ${data.title}`,
    message: `Submitted ${data.areaValue} ${data.areaUnit} ${data.propertyType} in ${data.locality}, ${data.city} (${data.intent}) for moderation.`,
    source: "sell_submission",
    leadStatus: "new",
    notes: [
      {
        id: crypto.randomUUID(),
        author: "Submission Portal",
        text: "Owner property submitted; awaiting admin verification before publishing.",
        createdAt: new Date().toISOString(),
        status: "new",
      },
    ],
  });

  await recordAuditLog({
    actorUserId: session?.id ?? null,
    actorEmail: session?.email ?? data.ownerPhone,
    actorRole: session?.role ?? "public_owner",
    action: "property.owner_submit",
    entityType: "property",
    entityId: created.id,
    details: { listingCode, city: data.city, status: "pending" },
  });

  return NextResponse.json(
    {
      submission: {
        id: created.id,
        listingCode: created.listingCode,
        status: created.status,
        enquiryRef: refCode,
      },
      message:
        "Your property has been submitted for agency review. It will appear publicly only after moderation approval.",
    },
    { status: 201 },
  );
}
