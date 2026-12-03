import React from "react";
import Link from "next/link";
import { MapPin, BedDouble, Bath, Maximize2, ArrowUpRight } from "lucide-react";
import { formatArea, formatPkr } from "@/lib/domain/formatters";
import type { PropertyRecord } from "@/lib/db/queries";

interface PropertyCardProps {
  property: PropertyRecord;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const cover =
    property.gallery?.[0] || "/media/jageer/stills/house-exterior.jpg";

  return (
    <article
      data-testid={`property-card-${property.listingCode}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-[#113222]/12 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl"
    >
      <Link href={`/property/${property.slug}`} className="relative block overflow-hidden">
        <img
          src={cover}
          alt={property.title}
          loading="lazy"
          decoding="async"
          className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#113222]/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F7F5EF]">
            {property.intent === "buy" ? "For Sale" : "For Rent"}
          </span>
          <span className="rounded-full bg-[#F7F5EF]/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#113222]">
            {property.propertyType}
          </span>
          {property.status === "reserved" && (
            <span className="rounded-full bg-amber-600 px-2.5 py-1 text-[11px] font-bold uppercase text-white">
              Reserved
            </span>
          )}
        </div>
        <div className="absolute bottom-3 right-3 rounded-full bg-[#081C16]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#DFC186]">
          {property.isDemo
            ? "Demo Listing / Illustrative"
            : property.verificationStatus === "verified"
              ? "Verified Listing"
              : "Unverified Submission"}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#85652D]">
            <span>{property.listingCode}</span>
            <span>{formatArea(property.areaValue, property.areaUnit)}</span>
          </div>

          <Link href={`/property/${property.slug}`}>
            <h3 className="mt-1.5 line-clamp-2 font-display text-xl font-bold text-[#17211D] group-hover:text-[#113222]">
              {property.title}
            </h3>
          </Link>

          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#4D5C55]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#A6854C]" />
            <span>
              {property.locality}, {property.city}
            </span>
          </p>
        </div>

        <div className="mt-4 border-t border-[#113222]/10 pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-lg font-extrabold text-[#113222]">
              {formatPkr(property.pricePkr, property.rentalPeriod)}
            </p>
            {property.isNegotiable && (
              <span className="text-[11px] font-medium text-[#4D5C55]">
                Negotiable
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-[#4D5C55]">
            <div className="flex items-center gap-3">
              {property.bedrooms > 0 && (
                <span className="inline-flex items-center gap-1">
                  <BedDouble className="h-3.5 w-3.5 text-[#113222]" />
                  {property.bedrooms} Beds
                </span>
              )}
              {property.bathrooms > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Bath className="h-3.5 w-3.5 text-[#113222]" />
                  {property.bathrooms} Baths
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Maximize2 className="h-3.5 w-3.5 text-[#113222]" />
                {formatArea(property.areaValue, property.areaUnit)}
              </span>
            </div>

            <Link
              href={`/property/${property.slug}`}
              className="inline-flex items-center gap-1 font-semibold text-[#113222] hover:text-[#85652D]"
            >
              <span>Details</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
