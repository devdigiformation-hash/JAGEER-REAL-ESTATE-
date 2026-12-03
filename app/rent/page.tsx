import type { Metadata } from "next";
import { PropertyCatalogView } from "@/components/properties/PropertyCatalogView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rent Properties",
  description: "Browse family homes, serviced apartments, and executive offices for rent.",
};

export default async function RentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <PropertyCatalogView
      basePath="/rent"
      eyebrow="Properties For Rent"
      heading="Residences & Offices Available for Lease"
      description="Monthly and annual rental listings with clear utility, furnishing, and maintenance disclosures."
      searchParams={params}
      lockIntent="rent"
    />
  );
}
