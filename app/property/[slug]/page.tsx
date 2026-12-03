import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  BedDouble,
  Bath,
  Car,
  Maximize2,
  CheckCircle2,
  ShieldAlert,
  ArrowLeft,
  Phone,
} from "lucide-react";
import { getPropertyBySlug } from "@/lib/db/queries";
import { getCurrentSession } from "@/lib/auth/session";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { savedProperties } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { formatArea, formatPkr } from "@/lib/domain/formatters";
import {
  PropertyDetailGallery,
  FavoriteAndWhatsAppBar,
} from "@/components/properties/PropertyDetailClient";
import { VisitBookingForm } from "@/components/forms/VisitBookingForm";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { BRAND } from "@/lib/constants/brand";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { property } = await getPropertyBySlug(slug);
  if (!property) {
    return { title: "Property Not Found" };
  }
  return {
    title: property.title,
    description: `${formatPkr(property.pricePkr, property.rentalPeriod)} · ${formatArea(property.areaValue, property.areaUnit)} in ${property.locality}, ${property.city}`,
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ property, agent }, session] = await Promise.all([
    getPropertyBySlug(slug),
    getCurrentSession().catch(() => null),
  ]);

  if (!property) {
    notFound();
  }

  let initialSaved = false;
  if (session && isDatabaseConfigured()) {
    try {
      const rows = await getDb()
        .select({ id: savedProperties.id })
        .from(savedProperties)
        .where(
          and(
            eq(savedProperties.userId, session.id),
            eq(savedProperties.propertyId, property.id),
          ),
        )
        .limit(1);
      initialSaved = rows.length > 0;
    } catch {
      initialSaved = false;
    }
  }

  const hasVerifiedMap =
    property.verificationStatus === "verified" &&
    property.latitude !== null &&
    property.longitude !== null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <FloatingWhatsApp
        listingTitle={property.title}
        listingCode={property.listingCode}
        city={property.city}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/properties"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#113222] hover:text-[#85652D]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Catalog</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-[#113222] px-3 py-1 text-[#F7F5EF]">
            {property.listingCode}
          </span>
          <span className="rounded-full bg-[#EFECE3] px-3 py-1 uppercase text-[#113222]">
            {property.intent === "buy" ? "For Sale" : "For Rent"} · {property.status}
          </span>
          <span className="rounded-full border border-[#C69A51]/50 bg-[#C69A51]/15 px-3 py-1 text-[#85652D]">
            {property.isDemo
              ? "Demo Listing / Illustrative"
              : property.verificationStatus === "verified"
                ? "Verified Listing"
                : "Pending Verification"}
          </span>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          <PropertyDetailGallery
            gallery={property.gallery}
            title={property.title}
            floorPlanUrl={property.floorPlanUrl}
            videoTourUrl={property.videoTourUrl}
          />

          <div className="rounded-3xl border border-[#113222]/12 bg-white p-6 sm:p-8">
            <h1 className="font-display text-3xl font-bold text-[#113222] sm:text-4xl">
              {property.title}
            </h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-[#4D5C55]">
              <MapPin className="h-4 w-4 text-[#A6854C]" />
              <span>
                {property.locality}, {property.city}
                {property.preciseAddress ? ` · ${property.preciseAddress}` : ""}
              </span>
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-[#F7F5EF] p-4 sm:grid-cols-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4D5C55]">
                  Area Size
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#113222]">
                  <Maximize2 className="h-4 w-4 text-[#A6854C]" />
                  {formatArea(property.areaValue, property.areaUnit)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4D5C55]">
                  Bedrooms
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#113222]">
                  <BedDouble className="h-4 w-4 text-[#A6854C]" />
                  {property.bedrooms || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4D5C55]">
                  Bathrooms
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#113222]">
                  <Bath className="h-4 w-4 text-[#A6854C]" />
                  {property.bathrooms || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4D5C55]">
                  Parking
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#113222]">
                  <Car className="h-4 w-4 text-[#A6854C]" />
                  {property.parkingSpaces ? `${property.parkingSpaces} Cars` : "Shared / Street"}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#113222]">
                Overview &amp; Specifications
              </h2>
              <p className="text-sm leading-relaxed text-[#17211D]/85 sm:text-base">
                {property.description}
              </p>
            </div>

            {(property.utilities.length > 0 || property.amenities.length > 0) && (
              <div className="mt-6 grid gap-6 border-t border-[#113222]/10 pt-6 sm:grid-cols-2">
                {property.utilities.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#85652D]">
                      Utilities
                    </h3>
                    <ul className="mt-3 space-y-1.5 text-sm text-[#17211D]">
                      {property.utilities.map((u) => (
                        <li key={u} className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#113222]" />
                          <span>{u}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {property.amenities.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#85652D]">
                      Features &amp; Amenities
                    </h3>
                    <ul className="mt-3 space-y-1.5 text-sm text-[#17211D]">
                      {property.amenities.map((a) => (
                        <li key={a} className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#A6854C]" />
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-[#C69A51]/35 bg-[#EFECE3] p-4 text-xs text-[#17211D]">
              <p className="flex items-center gap-2 font-semibold text-[#113222]">
                <ShieldAlert className="h-4 w-4 text-[#85652D]" />
                <span>Location &amp; Verification Notice</span>
              </p>
              {hasVerifiedMap ? (
                <p className="mt-1">
                  Verified coordinates: {property.latitude}, {property.longitude}
                </p>
              ) : (
                <p className="mt-1 text-[#4D5C55]">
                  Exact street address and interactive map coordinates are intentionally omitted until verified property documentation is supplied for this listing.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-[#113222]/15 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-[#85652D]">
              Asking Price (PKR)
            </p>
            <p className="mt-1 text-3xl font-extrabold text-[#113222]">
              {formatPkr(property.pricePkr, property.rentalPeriod)}
            </p>
            <p className="mt-1 text-xs text-[#4D5C55]">
              {property.isNegotiable ? "Negotiable · " : "Fixed demand · "}
              {property.maintenanceFeePkr
                ? `Est. monthly maintenance: PKR ${property.maintenanceFeePkr.toLocaleString("en-PK")}`
                : "Furnishing: " + property.furnishing}
            </p>

            <div className="mt-5">
              <FavoriteAndWhatsAppBar
                propertyId={property.id}
                listingCode={property.listingCode}
                title={property.title}
                city={property.city}
                initialSaved={initialSaved}
                isSignedIn={Boolean(session)}
              />
            </div>

            {agent && (
              <div className="mt-6 flex items-center gap-3.5 rounded-2xl border border-[#113222]/10 bg-[#F7F5EF] p-4">
                <img
                  src={agent.photoUrl || "/media/jageer/stills/agent-consulting.jpg"}
                  alt={agent.name}
                  className="h-14 w-14 rounded-full object-cover ring-2 ring-[#C69A51]"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/agents/${agent.slug}`}
                    className="block truncate font-semibold text-[#113222] hover:underline"
                  >
                    {agent.name}
                  </Link>
                  <p className="truncate text-xs text-[#4D5C55]">{agent.roleTitle}</p>
                  <a
                    href={BRAND.contact.phoneHref}
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#85652D]"
                  >
                    <Phone className="h-3 w-3" />
                    {BRAND.contact.phoneDisplay}
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#113222]/15 bg-white p-6 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-[#113222]">
              Book a Guided Viewing
            </h2>
            <p className="mt-1 mb-4 text-xs text-[#4D5C55]">
              Request a slot for {property.listingCode}; confirmation is subject to advisor schedule availability.
            </p>
            <VisitBookingForm
              properties={[
                {
                  id: property.id,
                  listingCode: property.listingCode,
                  title: property.title,
                  city: property.city,
                },
              ]}
              lockedPropertyId={property.id}
              defaultName={session?.name}
              defaultEmail={session?.email}
            />
          </div>

          <div className="rounded-3xl border border-[#113222]/15 bg-white p-6 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-[#113222]">
              Enquire Directly
            </h2>
            <p className="mt-1 mb-4 text-xs text-[#4D5C55]">
              Send questions to our consultation desk.
            </p>
            <EnquiryForm
              propertyId={property.id}
              source="property_page"
              defaultSubject={`Enquiry regarding ${property.listingCode}: ${property.title}`}
              defaultName={session?.name}
              defaultEmail={session?.email}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
