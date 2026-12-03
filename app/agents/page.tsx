import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Phone, Mail, ArrowRight } from "lucide-react";
import { getPublicAgents } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Advisors (Demo)",
  description: "Illustrative advisor profiles for the Jageer Real Estate concept portal.",
};

export default async function AgentsPage() {
  const agents = await getPublicAgents();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
        Advisory Profiles (Illustrative Demo)
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-[#113222] sm:text-5xl">
        Meet Our Demo Advisors
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-[#4D5C55] sm:text-base">
        The profiles below demonstrate advisor assignment, appointment routing, and portfolio coverage across Pakistan.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {agents.map((ag) => (
          <div
            key={ag.id}
            className="flex flex-col overflow-hidden rounded-3xl border border-[#113222]/15 bg-white shadow-sm sm:flex-row"
          >
            <img
              src={ag.photoUrl || "/media/jageer/stills/agent-consulting.jpg"}
              alt={ag.name}
              className="h-56 w-full object-cover sm:h-auto sm:w-48"
            />
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <span className="inline-block rounded-full bg-[#EFECE3] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#85652D]">
                  {ag.isDemo ? "Demo Profile" : "Agency Advisor"}
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#113222]">
                  {ag.name}
                </h2>
                <p className="text-xs font-medium text-[#4D5C55]">{ag.roleTitle}</p>
                <p className="mt-3 text-sm text-[#17211D]/85">{ag.bio}</p>
              </div>

              <div className="mt-4 space-y-2 border-t border-[#113222]/10 pt-4 text-xs text-[#4D5C55]">
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#A6854C]" />
                  <span>{ag.city} · Languages: {ag.languages}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[#A6854C]" />
                  <span>{ag.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#A6854C]" />
                  <span>{ag.email}</span>
                </p>
                <Link
                  href={`/agents/${ag.slug}`}
                  className="mt-2 inline-flex items-center gap-1 font-semibold text-[#113222] hover:text-[#85652D]"
                >
                  <span>View Assigned Listings</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
