import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "FAQs on property enquiries, viewing appointments, unit sizing, and concept disclosures.",
};

const FAQS = [
  {
    q: "Are the properties shown on Jageer Real Estate real listings for sale right now?",
    a: "Unless explicitly confirmed by an agency operator, this website functions as a DigiFormation concept portfolio showcase. Illustrative listings are marked clearly as 'Demo Listing / Illustrative'.",
  },
  {
    q: "How do owner property submissions work?",
    a: "Property owners can submit property details on /sell-with-us. All submissions are saved with status 'pending' and stay hidden from public search until an admin verifies and publishes them.",
  },
  {
    q: "How are Marla and Kanal dimensions handled?",
    a: "Each listing displays its exact database unit (Marla, Kanal, or sq ft) explicitly without guessing non-standard local conversion factors.",
  },
  {
    q: "Does booking a viewing confirm a legal contract or deposit?",
    a: "No. Jageer Real Estate is a lead-generation and viewing coordination platform. Submitting an appointment request checks for confirmed-slot overlaps and logs your request for advisor confirmation.",
  },
  {
    q: "Where is the physical Jageer Real Estate office located?",
    a: "Office address is currently set to 'Address to be confirmed' until an operating client provides a verified street location. The architectural office scenes are concept visuals.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
        Help &amp; Transparency
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-[#113222] sm:text-5xl">
        Frequently Asked Questions
      </h1>

      <div className="mt-8 space-y-4">
        {FAQS.map((item) => (
          <div
            key={item.q}
            className="rounded-3xl border border-[#113222]/12 bg-white p-6 shadow-sm"
          >
            <h2 className="font-display text-xl font-bold text-[#113222]">
              {item.q}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4D5C55]">{item.a}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-3xl bg-[#113222] p-6 text-[#F7F5EF]">
        <p className="text-sm">
          Have another question? Reach out directly via our{" "}
          <Link href="/contact" className="font-semibold text-[#DFC186] underline">
            contact desk
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
