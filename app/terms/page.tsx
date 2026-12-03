import type { Metadata } from "next";
import { PolicyPageLayout } from "@/components/layout/PolicyPageLayout";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <PolicyPageLayout eyebrow="Legal & Disclosures" title="Terms of Use">
      <p>
        Jageer Real Estate operates in concept portfolio mode unless confirmed by an authorized agency operator. Nothing on this site constitutes a binding real-estate offer, valuation, legal title guarantee, or financial advice.
      </p>
      <h2 className="font-display text-xl font-bold text-[#113222]">
        1. Illustrative Inventory
      </h2>
      <p>
        Sample properties labeled &ldquo;Demo Listing / Illustrative&rdquo; depict typical layout and Pakistani pricing formats in PKR. No online deposits or binding bookings are processed on this portal.
      </p>
      <h2 className="font-display text-xl font-bold text-[#113222]">
        2. Owner Submissions
      </h2>
      <p>
        Property submissions undergo agency moderation before publication. Submitting a form does not obligate publication or agency representation.
      </p>
    </PolicyPageLayout>
  );
}
