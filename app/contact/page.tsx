import type { Metadata } from "next";
import { Phone, Mail, MessageCircle, ExternalLink, MapPinOff } from "lucide-react";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { getSiteSettings } from "@/lib/db/queries";
import { getCurrentSession } from "@/lib/auth/session";
import { BRAND, buildWhatsAppUrl } from "@/lib/constants/brand";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Advisory Desk",
  description:
    "Contact Jageer Real Estate concept portal via enquiry form, WhatsApp, phone, or email.",
};

export default async function ContactPage() {
  const [settings, session] = await Promise.all([
    getSiteSettings(),
    getCurrentSession().catch(() => null),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
          Contact Jageer Real Estate
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#113222] sm:text-5xl">
          Connect With Our Consultation Desk
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#4D5C55] sm:text-base">
          {BRAND.conceptNotice}
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl bg-[#113222] p-6 text-[#F7F5EF] shadow-lg sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#DFC186]">
              DigiFormation Demo Channels
            </h2>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-[#C69A51]" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#F7F5EF]/70">
                    Pakistan Phone
                  </p>
                  <a
                    href={BRAND.contact.phoneHref}
                    className="font-semibold text-white hover:text-[#DFC186]"
                  >
                    {settings.phone}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-[#C69A51]" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#F7F5EF]/70">
                    Email
                  </p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="font-semibold text-white hover:text-[#DFC186]"
                  >
                    {settings.email}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPinOff className="mt-0.5 h-4 w-4 text-[#C69A51]" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#F7F5EF]/70">
                    Office Location
                  </p>
                  <p className="font-semibold text-[#DFC186]">
                    {settings.officeAddress}
                  </p>
                  <p className="mt-1 text-xs text-[#F7F5EF]/70">
                    Illustrated office scenes are concept visuals only; no physical street address is claimed until confirmed.
                  </p>
                </div>
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#1FAF54] px-4 py-2.5 text-xs font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp (Branded)</span>
              </a>
              <a
                href={buildWhatsAppUrl({ usePhoneFallback: true })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#F7F5EF]/25 px-4 py-2.5 text-xs font-semibold text-[#F7F5EF]"
              >
                <span>WhatsApp Direct #</span>
              </a>
            </div>

            <div className="mt-6 border-t border-white/15 pt-4 text-xs text-[#F7F5EF]/75">
              DigiFormation Digital Platforms:
              <div className="mt-2 flex flex-wrap gap-4">
                <a
                  href={BRAND.contact.developerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#DFC186] underline"
                >
                  www.digiformation.co.uk
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={BRAND.contact.secondarySiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#DFC186] underline"
                >
                  digibizos.co.uk
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#113222]/15 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-[#113222]">
            Send an Enquiry
          </h2>
          <p className="mt-1 mb-5 text-xs text-[#4D5C55]">
            Enquiries are logged directly into the Jageer Real Estate pipeline for follow-up.
          </p>
          <EnquiryForm
            defaultName={session?.name}
            defaultEmail={session?.email}
          />
        </div>
      </div>
    </div>
  );
}
