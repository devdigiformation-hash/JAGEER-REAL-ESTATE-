import type { Metadata } from "next";
import { PropertyCatalogView } from "@/components/properties/PropertyCatalogView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Commercial Properties",
  description: "Commercial showrooms, shops, corporate office suites, and boulevard plots.",
};

export default async function CommercialPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <PropertyCatalogView
      basePath="/commercial"
      eyebrow="Commercial & Corporate Desk"
      heading="Shops, Corporate Offices & Commercial Plazas"
      description="Explore commercial retail bays, executive workspaces, and mixed-use boulevard developments."
      searchParams={params}
      typesIn={["shop", "office", "commercial"]}
    />
  );
}
