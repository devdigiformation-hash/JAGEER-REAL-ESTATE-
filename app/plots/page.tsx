import type { Metadata } from "next";
import { PropertyCatalogView } from "@/components/properties/PropertyCatalogView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Residential & Commercial Plots",
  description: "Browse Marla and Kanal residential and commercial plots across Pakistan.",
};

export default async function PlotsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <PropertyCatalogView
      basePath="/plots"
      eyebrow="Marla & Kanal Inventory"
      heading="Residential & Investment Plots"
      description="Inspect dimensions in Marla and Kanal with explicit unit rules, utility provisioning, and illustrative site diagrams."
      searchParams={params}
      lockType="plot"
    />
  );
}
