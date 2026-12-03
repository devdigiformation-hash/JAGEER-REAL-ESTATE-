import type { Metadata } from "next";
import { queryPublicProperties } from "@/lib/db/queries";
import { getCurrentSession } from "@/lib/auth/session";
import { VisitBookingForm } from "@/components/forms/VisitBookingForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book a Viewing",
  description:
    "Schedule an appointment to view residential, commercial, or plot listings with Jageer Real Estate.",
};

export default async function BookVisitPage() {
  const [propsRes, session] = await Promise.all([
    queryPublicProperties({ page: 1, pageSize: 24 }),
    getCurrentSession().catch(() => null),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
        Appointment Scheduling
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-[#113222] sm:text-5xl">
        Book a Private Property Tour
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#4D5C55] sm:text-base">
        Select a listing and preferred time window. Our scheduling engine automatically prevents overlapping confirmed appointments for the same property hour.
      </p>

      <div className="mt-8 rounded-3xl border border-[#113222]/15 bg-white p-6 shadow-sm sm:p-8">
        <VisitBookingForm
          properties={propsRes.items.map((p) => ({
            id: p.id,
            listingCode: p.listingCode,
            title: p.title,
            city: p.city,
          }))}
          defaultName={session?.name}
          defaultEmail={session?.email}
        />
      </div>
    </div>
  );
}
