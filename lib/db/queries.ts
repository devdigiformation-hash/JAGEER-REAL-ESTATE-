import { unstable_cache } from "next/cache";
import {
  and,
  asc,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  lte,
  or,
  sql,
} from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "./index";
import {
  agents,
  properties,
  siteSettings,
} from "./schema";
import type { PropertyFilterParams } from "@/lib/domain/formatters";
import { SEED_AGENTS, SEED_PROPERTIES } from "./seed-data";
import { BRAND } from "@/lib/constants/brand";

export type PropertyRecord = typeof properties.$inferSelect;
export type AgentRecord = typeof agents.$inferSelect;
export type SiteSettingsRecord = typeof siteSettings.$inferSelect;

export interface PropertyListResult {
  items: PropertyRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  isDemoFallback: boolean;
}

function mapSeedPropertyFallback(seed: (typeof SEED_PROPERTIES)[number], index: number): PropertyRecord {
  const now = new Date("2026-12-01T00:00:00.000Z");
  return {
    id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
    listingCode: seed.listingCode,
    slug: seed.slug,
    title: seed.title,
    propertyType: seed.propertyType,
    intent: seed.intent,
    status: seed.status,
    description: seed.description,
    city: seed.city,
    locality: seed.locality,
    preciseAddress: null,
    latitude: null,
    longitude: null,
    pricePkr: seed.pricePkr,
    rentalPeriod: seed.rentalPeriod,
    maintenanceFeePkr: seed.maintenanceFeePkr,
    isNegotiable: seed.isNegotiable,
    areaValue: seed.areaValue,
    areaUnit: seed.areaUnit,
    coveredAreaSqft: seed.coveredAreaSqft,
    bedrooms: seed.bedrooms,
    bathrooms: seed.bathrooms,
    parkingSpaces: seed.parkingSpaces,
    furnishing: seed.furnishing,
    utilities: seed.utilities,
    amenities: seed.amenities,
    gallery: seed.gallery,
    videoTourUrl: seed.videoTourUrl,
    floorPlanUrl: seed.floorPlanUrl,
    verificationStatus: seed.verificationStatus,
    isDemo: seed.isDemo,
    isFeatured: seed.isFeatured,
    agentId: null,
    submittedByUserId: null,
    ownerName: null,
    ownerPhone: null,
    moderationNotes: null,
    publishedAt: now,
    createdAt: now,
    updatedAt: now,
  };
}

function filterFallbackProperties(filters: PropertyFilterParams): PropertyListResult {
  let rows = SEED_PROPERTIES.map(mapSeedPropertyFallback).filter(
    (p) => p.status === "published" || p.status === "reserved",
  );

  if (filters.q) {
    const q = filters.q.toLowerCase();
    rows = rows.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.locality.toLowerCase().includes(q) ||
        p.listingCode.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
  }
  if (filters.city) {
    const c = filters.city.toLowerCase();
    rows = rows.filter((p) => p.city.toLowerCase() === c);
  }
  if (filters.locality) {
    const l = filters.locality.toLowerCase();
    rows = rows.filter((p) => p.locality.toLowerCase().includes(l));
  }
  if (filters.intent) rows = rows.filter((p) => p.intent === filters.intent);
  if (filters.type) rows = rows.filter((p) => p.propertyType === filters.type);
  if (filters.minPrice) rows = rows.filter((p) => p.pricePkr >= filters.minPrice!);
  if (filters.maxPrice) rows = rows.filter((p) => p.pricePkr <= filters.maxPrice!);
  if (filters.bedrooms) rows = rows.filter((p) => p.bedrooms >= filters.bedrooms!);
  if (filters.bathrooms) rows = rows.filter((p) => p.bathrooms >= filters.bathrooms!);
  if (filters.minArea) rows = rows.filter((p) => p.areaValue >= filters.minArea!);
  if (filters.areaUnit) rows = rows.filter((p) => p.areaUnit === filters.areaUnit);
  if (filters.verifiedOnly) {
    rows = rows.filter((p) => p.verificationStatus === "verified");
  }

  if (filters.sort === "price_asc") rows.sort((a, b) => a.pricePkr - b.pricePkr);
  else if (filters.sort === "price_desc") rows.sort((a, b) => b.pricePkr - a.pricePkr);
  else if (filters.sort === "size_desc") rows.sort((a, b) => b.areaValue - a.areaValue);

  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, filters.pageSize ?? 9));
  const total = rows.length;
  const start = (page - 1) * pageSize;

  return {
    items: rows.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    isDemoFallback: true,
  };
}

export async function queryPublicProperties(
  filters: PropertyFilterParams,
  extra?: { typesIn?: string[] },
): Promise<PropertyListResult> {
  if (!isDatabaseConfigured()) {
    let result = filterFallbackProperties(filters);
    if (extra?.typesIn?.length) {
      const filtered = result.items.filter((i) => extra.typesIn!.includes(i.propertyType));
      result = {
        ...result,
        items: filtered,
        total: filtered.length,
        totalPages: 1,
      };
    }
    return result;
  }

  try {
    const db = getDb();
    const conditions = [inArray(properties.status, ["published", "reserved"])];

    if (extra?.typesIn?.length) {
      conditions.push(inArray(properties.propertyType, extra.typesIn));
    } else if (filters.type) {
      conditions.push(eq(properties.propertyType, filters.type));
    }

    if (filters.intent) conditions.push(eq(properties.intent, filters.intent));
    if (filters.city) conditions.push(ilike(properties.city, filters.city));
    if (filters.locality) conditions.push(ilike(properties.locality, `%${filters.locality}%`));
    if (filters.minPrice) conditions.push(gte(properties.pricePkr, filters.minPrice));
    if (filters.maxPrice) conditions.push(lte(properties.pricePkr, filters.maxPrice));
    if (filters.bedrooms) conditions.push(gte(properties.bedrooms, filters.bedrooms));
    if (filters.bathrooms) conditions.push(gte(properties.bathrooms, filters.bathrooms));
    if (filters.minArea) conditions.push(gte(properties.areaValue, filters.minArea));
    if (filters.areaUnit) conditions.push(eq(properties.areaUnit, filters.areaUnit));
    if (filters.verifiedOnly) conditions.push(eq(properties.verificationStatus, "verified"));

    if (filters.q) {
      const pattern = `%${filters.q}%`;
      conditions.push(
        or(
          ilike(properties.title, pattern),
          ilike(properties.city, pattern),
          ilike(properties.locality, pattern),
          ilike(properties.listingCode, pattern),
          ilike(properties.description, pattern),
        )!,
      );
    }

    const whereClause = and(...conditions);
    const page = Math.max(1, filters.page ?? 1);
    const pageSize = Math.min(24, Math.max(1, filters.pageSize ?? 9));

    const orderCol =
      filters.sort === "price_asc"
        ? asc(properties.pricePkr)
        : filters.sort === "price_desc"
          ? desc(properties.pricePkr)
          : filters.sort === "size_desc"
            ? desc(properties.areaValue)
            : desc(properties.createdAt);

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(properties)
      .where(whereClause);

    const rows = await db
      .select()
      .from(properties)
      .where(whereClause)
      .orderBy(desc(properties.isFeatured), orderCol)
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    return {
      items: rows,
      total: count,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(count / pageSize)),
      isDemoFallback: false,
    };
  } catch (err) {
    console.error("queryPublicProperties error, using fallback:", err);
    return filterFallbackProperties(filters);
  }
}

export async function getPropertyBySlug(slug: string): Promise<{
  property: PropertyRecord | null;
  agent: AgentRecord | null;
}> {
  const fallbackBySlug = () => {
    const idx = SEED_PROPERTIES.findIndex((p) => p.slug === slug);
    if (idx === -1) return { property: null, agent: null };
    const prop = mapSeedPropertyFallback(SEED_PROPERTIES[idx], idx);
    const ag = SEED_AGENTS.find((a) => a.slug === SEED_PROPERTIES[idx].agentSlug);
    return {
      property: prop,
      agent: ag
        ? {
            id: "00000000-0000-4000-8000-0000000000a1",
            userId: null,
            ...ag,
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
          }
        : null,
    };
  };

  if (!isDatabaseConfigured()) {
    return fallbackBySlug();
  }

  try {
    const db = getDb();
    const [prop] = await db
      .select()
      .from(properties)
      .where(
        and(
          eq(properties.slug, slug),
          inArray(properties.status, ["published", "reserved", "sold", "rented"]),
        ),
      )
      .limit(1);

    if (!prop) return { property: null, agent: null };

    let agent: AgentRecord | null = null;
    if (prop.agentId) {
      const [found] = await db
        .select()
        .from(agents)
        .where(eq(agents.id, prop.agentId))
        .limit(1);
      agent = found ?? null;
    }

    return { property: prop, agent };
  } catch (err) {
    console.error("getPropertyBySlug error, using fallback:", err);
    return fallbackBySlug();
  }
}

export async function getPublicAgents(): Promise<AgentRecord[]> {
  const fallbackAgents = () =>
    SEED_AGENTS.map((a, idx) => ({
      id: `00000000-0000-4000-8000-0000000000a${idx + 1}`,
      userId: null,
      ...a,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

  if (!isDatabaseConfigured()) {
    return fallbackAgents();
  }
  try {
    const db = getDb();
    return await db
      .select()
      .from(agents)
      .where(eq(agents.isActive, true))
      .orderBy(asc(agents.name));
  } catch {
    return fallbackAgents();
  }
}

export async function getAgentBySlug(slug: string): Promise<{
  agent: AgentRecord | null;
  listings: PropertyRecord[];
}> {
  const fallbackAgent = async () => {
    const list = await getPublicAgents();
    const ag = list.find((a) => a.slug === slug) ?? null;
    if (!ag) return { agent: null, listings: [] };
    const matched = SEED_PROPERTIES.map(mapSeedPropertyFallback).filter((_, i) => {
      return SEED_PROPERTIES[i]?.agentSlug === slug;
    });
    return { agent: ag, listings: matched };
  };

  if (!isDatabaseConfigured()) {
    return fallbackAgent();
  }
  try {
    const db = getDb();
    const [ag] = await db.select().from(agents).where(eq(agents.slug, slug)).limit(1);
    if (!ag) return { agent: null, listings: [] };
    const listings = await db
      .select()
      .from(properties)
      .where(and(eq(properties.agentId, ag.id), eq(properties.status, "published")))
      .orderBy(desc(properties.createdAt));
    return { agent: ag, listings };
  } catch {
    return fallbackAgent();
  }
}

export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettingsRecord> => {
    const defaults: SiteSettingsRecord = {
      id: 1,
      agencyName: BRAND.name,
      phone: BRAND.contact.phoneDisplay,
      whatsappUrl: BRAND.contact.whatsappPrimaryBase,
      whatsappFallbackUrl: BRAND.contact.whatsappFallbackBase,
      email: BRAND.contact.email,
      officeAddress: BRAND.contact.officeAddressDefault,
      isConceptMode: true,
      updatedAt: new Date("2026-12-01T00:00:00.000Z"),
    };
    if (!isDatabaseConfigured()) return defaults;
    try {
      const db = getDb();
      const [row] = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.id, 1))
        .limit(1);
      return row ?? defaults;
    } catch {
      return defaults;
    }
  },
  ["site-settings"],
  { revalidate: 60, tags: ["site-settings"] },
);
