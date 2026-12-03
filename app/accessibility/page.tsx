import type { Metadata } from "next";
import { PolicyPageLayout } from "@/components/layout/PolicyPageLayout";
import { BRAND } from "@/lib/constants/brand";

export const metadata: Metadata = { title: "Accessibility Statement" };

export default function AccessibilityPage() {
  return (
    <PolicyPageLayout eyebrow="Inclusive Experience" title="Accessibility">
      <p>
        This portal is engineered to align with WCAG 2.1 AA contrast, semantic landmark structure, keyboard focus visibility, and descriptive alt text across property imagery and cinematic stages.
      </p>
      <h2 className="font-display text-xl font-bold text-[#113222]">
        Reduced Motion Support
      </h2>
      <p>
        Visitors with <code>prefers-reduced-motion: reduce</code> enabled automatically receive static high-resolution chapter posters with standard vertical scroll and next-section navigation links instead of scroll-linked frame animation.
      </p>
      <h2 className="font-display text-xl font-bold text-[#113222]">
        Feedback
      </h2>
      <p>
        Report any accessibility barrier to{" "}
        <a href={`mailto:${BRAND.contact.email}`} className="font-semibold text-[#113222] underline">
          {BRAND.contact.email}
        </a>
        .
      </p>
    </PolicyPageLayout>
  );
}
