import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { getCurrentSession } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/db/queries";
import { BRAND } from "@/lib/constants/brand";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const nastaliq = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-urdu",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://jageer-real-estate.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${BRAND.name} | Pakistani Real Estate Portal & Advisory Concept`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Jageer Real Estate concept portal by DigiFormation — explore Pakistani residential homes, plots, commercial offices, private property tours, and advisory enquiries.",
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    title: `${BRAND.name} | Pakistani Real Estate Portal`,
    description:
      "Concept Pakistani real estate showcase featuring guided property tours, transparent PKR listings, and appointment booking.",
    images: ["/media/jageer/scene-01-office/poster.jpg"],
  },
  icons: {
    icon: "/brand/jageer-app-icon.png",
    apple: "/brand/jageer-app-icon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [session, settings] = await Promise.all([
    getCurrentSession().catch(() => null),
    getSiteSettings().catch(() => null),
  ]);

  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${cormorant.variable} ${nastaliq.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#F7F5EF] text-[#17211D] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#113222] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to main content
        </a>
        <SiteHeader user={session} />
        <main id="main-content" className="flex-1 pt-[72px]">
          {children}
        </main>
        <SiteFooter
          phone={settings?.phone}
          email={settings?.email}
          whatsappPrimary={settings?.whatsappUrl}
        />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
