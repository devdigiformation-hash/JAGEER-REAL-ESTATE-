import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone, Mail } from "lucide-react";
import { getAgentBySlug } from "@/lib/db/queries";
import { PropertyCard } from "@/components/properties/PropertyCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { agent } = await getAgentBySlug(slug);
  return { title: agent ? agent.name : "Advisor Not Found" };
}

export default async function AgentProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { agent, listings } = await getAgentBySlug(slug);
  if (!agent) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/agents"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#113222]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>All Advisors</span>
      </Link>

      <div className="mt-6 flex flex-col items-start gap-6 rounded-3xl border border-[#113222]/15 bg-white p-6 sm:flex-row sm:p-8">
        <img
          src={agent.photoUrl || "/media/jageer/stills/agent-consulting.jpg"}
          alt={agent.name}
          className="h-28 w-28 rounded-2xl object-cover ring-2 ring-[#C69A51]"
        />
        <div className="space-y-2">
          <span className="rounded-full bg-[#EFECE3] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#85652D]">
            {agent.isDemo ? "Demo Advisor / Illustrative" : "Active Advisor"}
          </span>
          <h1 className="font-display text-3xl font-bold text-[#113222]">
            {agent.name}
          </h1>
          <p className="text-sm font-medium text-[#4D5C55]">
            {agent.roleTitle} · {agent.city}
          </p>
          <p className="max-w-2xl text-sm text-[#17211D]/85">{agent.bio}</p>
          <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold text-[#113222]">
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 text-[#A6854C]" />
              {agent.phone}
            </span>
            <span className="inline-flex items-center gap-1">
              <Mail className="h-3.5 w-3.5 text-[#A6854C]" />
              {agent.email}
            </span>
          </div>
        </div>
      </div>

      <h2 className="mt-10 font-display text-2xl font-bold text-[#113222]">
        Assigned Listings ({listings.length})
      </h2>
      <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((p) => (
          <PropertyCard key={p.id} property={p} />
        ))}
      </div>
    </div>
  );
}
