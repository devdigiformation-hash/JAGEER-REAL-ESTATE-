import type { Metadata } from "next";
import { PropertyCatalogView } from "@/components/properties/PropertyCatalogView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Properties",
  description:
    "Search residential homes, apartments, plots, and commercial properties across Pakistan in PKR.",
};

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <PropertyCatalogView
      basePath="/properties"
      eyebrow="Complete Pakistani Catalog"
      heading="Explore All Properties"
      description="Filter residential houses, apartments, marla/kanal plots, and commercial offices with transparent PKR pricing."
      searchParams={params}
    />
  );
}
