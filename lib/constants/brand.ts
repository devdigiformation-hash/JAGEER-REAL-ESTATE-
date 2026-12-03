export const BRAND = {
  name: "Jageer Real Estate",
  tagline: "Trusted Pakistani Property Advisory & Private Viewings",
  conceptNotice:
    "Concept Portfolio Project — Listings, advisor profiles, and viewing workflows shown on this demonstration site are illustrative unless confirmed by the agency operator.",
  contact: {
    phoneDisplay: "0316-4467464",
    phoneHref: "tel:+923164467464",
    whatsappPrimaryBase: "https://wa.me/digiformationltd",
    whatsappFallbackBase: "https://wa.me/923164467464",
    email: "info@digiformation.co.uk",
    officeAddressDefault: "Address to be confirmed",
    developerName: "DigiFormation",
    developerUrl: "https://www.digiformation.co.uk/",
    secondarySiteName: "DigiBizOS",
    secondarySiteUrl: "https://digibizos.co.uk/",
  },
  palette: {
    forest: "#113222",
    emerald: "#123F34",
    deepEmerald: "#0B2822",
    gold: "#C69A51",
    bronze: "#A6854C",
    ivory: "#F7F5EF",
    charcoal: "#17211D",
  },
  logos: {
    mark: "/brand/jageer-logo-mark.png",
    transparent: "/brand/jageer-logo-transparent.png",
    source: "/brand/jageer-logo-source.jpg",
    appIcon: "/brand/jageer-app-icon.png",
  },
} as const;

export interface WhatsAppLinkOptions {
  listingTitle?: string;
  listingCode?: string;
  city?: string;
  customMessage?: string;
  usePhoneFallback?: boolean;
}

/**
 * Builds an accessible WhatsApp link with a meaningful prefilled message.
 * Uses the user-supplied branded link (`wa.me/digiformationltd`) by default,
 * with verified phone fallback (`wa.me/923164467464`) when requested or for
 * strict tel-style clients.
 */
export function buildWhatsAppUrl(options: WhatsAppLinkOptions = {}): string {
  const base = options.usePhoneFallback
    ? BRAND.contact.whatsappFallbackBase
    : BRAND.contact.whatsappPrimaryBase;

  let text = options.customMessage?.trim();
  if (!text) {
    if (options.listingTitle || options.listingCode) {
      const parts = [
        "Assalam-o-Alaikum Jageer Real Estate team,",
        `I would like details for ${options.listingTitle ?? "your property listing"}`,
      ];
      if (options.listingCode) parts.push(`(Ref: ${options.listingCode})`);
      if (options.city) parts.push(`in ${options.city}`);
      parts.push("— Please share availability and viewing schedule.");
      text = parts.join(" ");
    } else {
      text =
        "Assalam-o-Alaikum Jageer Real Estate team, I would like to enquire about properties and schedule a consultation.";
    }
  }

  return `${base}?text=${encodeURIComponent(text)}`;
}
