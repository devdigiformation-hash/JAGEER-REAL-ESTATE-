import type { Metadata } from "next";
import { OwnerSubmissionForm } from "@/components/forms/OwnerSubmissionForm";
import { ShieldCheck, Clock3, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Sell or List With Us",
  description:
    "Submit your residential home, plot, or commercial property for Jageer Real Estate moderation and advisory review.",
};

export default function SellWithUsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
          Owner Property Submission
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#113222] sm:text-5xl">
          Sell or Lease Your Property Through Guided Advisory
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#4D5C55] sm:text-base">
          Submit your property details below. Every submission enters our internal moderation queue first so pricing, area units, and owner contact details are verified before anything appears publicly.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#113222]/12 bg-white p-4">
          <Clock3 className="h-5 w-5 text-[#113222]" />
          <p className="mt-2 text-sm font-bold text-[#113222]">1. Pending Review</p>
          <p className="mt-1 text-xs text-[#4D5C55]">
            Saved privately as pending moderation — never exposed publicly without approval.
          </p>
        </div>
        <div className="rounded-2xl border border-[#113222]/12 bg-white p-4">
          <ShieldCheck className="h-5 w-5 text-[#113222]" />
          <p className="mt-2 text-sm font-bold text-[#113222]">2. Advisor Verification</p>
          <p className="mt-1 text-xs text-[#4D5C55]">
            Staff check size units, city locality, and assign an advisor for visits.
          </p>
        </div>
        <div className="rounded-2xl border border-[#113222]/12 bg-white p-4">
          <CheckCircle2 className="h-5 w-5 text-[#113222]" />
          <p className="mt-2 text-sm font-bold text-[#113222]">3. Published Catalog</p>
          <p className="mt-1 text-xs text-[#4D5C55]">
            Once approved in admin moderation, the listing goes live across search and mobile.
          </p>
        </div>
      </div>

      <div className="mt-8">
        <OwnerSubmissionForm />
      </div>
    </div>
  );
}
