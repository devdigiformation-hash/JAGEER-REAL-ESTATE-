import type { Metadata } from "next";
import { PolicyPageLayout } from "@/components/layout/PolicyPageLayout";
import { BRAND } from "@/lib/constants/brand";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <PolicyPageLayout eyebrow="Legal & Data Governance" title="Privacy Policy">
      <p>
        This website is a demonstration real-estate platform created by{" "}
        <strong>{BRAND.contact.developerName}</strong> for <strong>{BRAND.name}</strong>.
        Contact details you enter into enquiry, viewing-booking, owner submission, or registration forms are stored solely to demonstrate lead and customer portal workflows.
      </p>
      <h2 className="font-display text-xl font-bold text-[#113222]">
        1. Customer Data Isolation
      </h2>
      <p>
        Signed-in customer accounts can only view their own saved properties, enquiries, and viewing appointments. Customer phone numbers and emails are never exposed publicly on listing pages.
      </p>
      <h2 className="font-display text-xl font-bold text-[#113222]">
        2. Contact &amp; Removal Requests
      </h2>
      <p>
        To request deletion of test or enquiry submissions, email{" "}
        <a href={`mailto:${BRAND.contact.email}`} className="font-semibold text-[#113222] underline">
          {BRAND.contact.email}
        </a>{" "}
        or call {BRAND.contact.phoneDisplay}.
      </p>
    </PolicyPageLayout>
  );
}
