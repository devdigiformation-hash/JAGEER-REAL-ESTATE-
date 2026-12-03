import type { Metadata } from "next";
import { PropertyCatalogView } from "@/components/properties/PropertyCatalogView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buy Properties",
  description: "Explore residential and commercial properties for sale in Pakistan.",
};

export default async function BuyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <PropertyCatalogView
      basePath="/buy"
      eyebrow="Properties For Sale"
      heading="Homes, Plots & Commercial Assets to Buy"
      description="Illustrative for-sale opportunities across Lahore, Islamabad, Rawalpindi, Karachi, and Multan."
      searchParams={params}
      lockIntent="buy"
    />
  );
}
