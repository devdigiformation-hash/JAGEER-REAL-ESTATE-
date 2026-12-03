import React from "react";
import Link from "next/link";
import { Phone, Mail, MessageCircle, ExternalLink } from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/constants/brand";

interface SiteFooterProps {
  phone?: string;
  email?: string;
  whatsappPrimary?: string;
}

export function SiteFooter({ phone, email, whatsappPrimary }: SiteFooterProps) {
  const year = new Date().getFullYear();
  const displayPhone = phone || BRAND.contact.phoneDisplay;
  const displayEmail = email || BRAND.contact.email;
  const waHref = whatsappPrimary
    ? `${whatsappPrimary}?text=${encodeURIComponent(
        "Assalam-o-Alaikum Jageer Real Estate team, I would like property consultation assistance.",
      )}`
    : buildWhatsAppUrl();

  return (
    <footer className="border-t border-[#C69A51]/25 bg-[#0B2822] text-[#F7F5EF]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="inline-flex items-center rounded-2xl bg-[#F7F5EF] px-4 py-2.5 shadow-sm">
              <img
                src={BRAND.logos.mark}
                alt="Jageer Real Estate"
                width={96}
                height={66}
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="text-sm leading-relaxed text-[#F7F5EF]/80">
              {BRAND.tagline}. Concept real-estate showcase across Pakistan&apos;s
              residential, plot, and commercial districts.
            </p>
            <p className="rounded-xl border border-[#C69A51]/30 bg-[#113222]/60 px-3 py-2 text-xs text-[#DFC186]">
              Concept portfolio project. Illustrative sample listings &amp; advisors unless confirmed by operator.
            </p>
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-[#DFC186]">
              Explore Inventory
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F7F5EF]/80">
              <li>
                <Link href="/properties" className="hover:text-[#DFC186]">
                  All Properties
                </Link>
              </li>
              <li>
                <Link href="/buy" className="hover:text-[#DFC186]">
                  Properties for Sale
                </Link>
              </li>
              <li>
                <Link href="/rent" className="hover:text-[#DFC186]">
                  Homes &amp; Suites for Rent
                </Link>
              </li>
              <li>
                <Link href="/commercial" className="hover:text-[#DFC186]">
                  Commercial Spaces
                </Link>
              </li>
              <li>
                <Link href="/plots" className="hover:text-[#DFC186]">
                  Residential &amp; Commercial Plots
                </Link>
              </li>
              <li>
                <Link href="/sell-with-us" className="hover:text-[#DFC186]">
                  Sell or List With Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-[#DFC186]">
              Client Resources
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F7F5EF]/80">
              <li>
                <Link href="/book-visit" className="hover:text-[#DFC186]">
                  Book a Property Viewing
                </Link>
              </li>
              <li>
                <Link href="/agents" className="hover:text-[#DFC186]">
                  Advisory Team (Demo)
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#DFC186]">
                  About This Concept
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#DFC186]">
                  FAQs &amp; Disclaimers
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#DFC186]">
                  Contact Advisory Desk
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-[#DFC186]">
                  Customer Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-[#DFC186]">
              Direct Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#F7F5EF]/85">
              <li>
                <a
                  href={`tel:+92${displayPhone.replace(/^0/, "").replace(/\D/g, "")}`}
                  className="inline-flex items-center gap-2 hover:text-[#DFC186]"
                >
                  <Phone className="h-4 w-4 text-[#C69A51]" />
                  <span>{displayPhone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${displayEmail}`}
                  className="inline-flex items-center gap-2 hover:text-[#DFC186]"
                >
                  <Mail className="h-4 w-4 text-[#C69A51]" />
                  <span>{displayEmail}</span>
                </a>
              </li>
              <li className="flex flex-wrap gap-2 pt-1">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1F7A4C] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#258f5a]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp Desk</span>
                </a>
                <a
                  href={buildWhatsAppUrl({ usePhoneFallback: true })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#F7F5EF]/20 px-3 py-1.5 text-xs text-[#F7F5EF]/80 hover:border-[#DFC186]"
                >
                  <span>Direct # Fallback</span>
                </a>
              </li>
              <li className="pt-2 text-xs text-[#F7F5EF]/70">
                DigiFormation Platforms:
                <div className="mt-1 flex flex-wrap gap-3">
                  <a
                    href={BRAND.contact.developerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#DFC186] underline underline-offset-2"
                  >
                    digiformation.co.uk
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={BRAND.contact.secondarySiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#DFC186] underline underline-offset-2"
                  >
                    digibizos.co.uk
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#F7F5EF]/15 pt-8 text-xs text-[#F7F5EF]/75 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>&copy; {year} Jageer Real Estate. All Rights Reserved.</span>
            <span>|</span>
            <span>
              Designed &amp; Developed by{" "}
              <a
                href={BRAND.contact.developerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#DFC186] underline underline-offset-2 hover:text-white"
              >
                DigiFormation
              </a>
            </span>
          </div>

          <div className="flex flex-wrap gap-4">
            <Link href="/privacy" className="hover:text-[#DFC186]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#DFC186]">
              Terms
            </Link>
            <Link href="/cookies" className="hover:text-[#DFC186]">
              Cookie Policy
            </Link>
            <Link href="/accessibility" className="hover:text-[#DFC186]">
              Accessibility
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
