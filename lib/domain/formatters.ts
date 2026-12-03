export const PROPERTY_TYPES = [
  "house",
  "apartment",
  "plot",
  "shop",
  "office",
  "commercial",
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const PROPERTY_INTENTS = ["buy", "rent"] as const;
export type PropertyIntent = (typeof PROPERTY_INTENTS)[number];

export const PROPERTY_STATUSES = [
  "draft",
  "pending",
  "published",
  "reserved",
  "sold",
  "rented",
  "archived",
] as const;
export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];

export const AREA_UNITS = ["marla", "kanal", "sqft"] as const;
export type AreaUnit = (typeof AREA_UNITS)[number];

export const LEAD_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "viewing_scheduled",
  "negotiation",
  "closed",
  "lost",
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const VISIT_STATUSES = [
  "requested",
  "confirmed",
  "rescheduled",
  "completed",
  "cancelled",
] as const;
export type VisitStatus = (typeof VISIT_STATUSES)[number];

export interface PropertyFilterParams {
  q?: string;
  city?: string;
  locality?: string;
  intent?: PropertyIntent | "";
  type?: PropertyType | "";
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  minArea?: number;
  areaUnit?: AreaUnit | "";
  verifiedOnly?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "size_desc";
  page?: number;
  pageSize?: number;
}

/**
 * Formats Pakistani Rupees cleanly with Crore / Lakh summary while keeping exact PKR legible.
 */
export function formatPkr(amount: number, rentalPeriod?: string | null): string {
  if (!Number.isFinite(amount) || amount < 0) return "PKR —";
  let shortLabel = "";
  if (amount >= 10_000_000) {
    const crore = amount / 10_000_000;
    shortLabel = `PKR ${Number.isInteger(crore) ? crore : crore.toFixed(2)} Crore`;
  } else if (amount >= 100_000) {
    const lakh = amount / 100_000;
    shortLabel = `PKR ${Number.isInteger(lakh) ? lakh : lakh.toFixed(2)} Lakh`;
  } else {
    shortLabel = `PKR ${amount.toLocaleString("en-PK")}`;
  }

  if (rentalPeriod === "monthly") return `${shortLabel} / month`;
  if (rentalPeriod === "yearly") return `${shortLabel} / year`;
  return shortLabel;
}

/**
 * Formats land area explicitly with its unit without ambiguous cross-unit guessing.
 */
export function formatArea(value: number, unit: AreaUnit | string): string {
  const clean = Number.isInteger(value) ? String(value) : value.toFixed(1);
  if (unit === "marla") return `${clean} Marla`;
  if (unit === "kanal") return `${clean} Kanal`;
  if (unit === "sqft") return `${Number(value).toLocaleString("en-PK")} sq ft`;
  return `${clean} ${unit}`;
}

/**
 * Maps normalized scroll progress [0, 1] deterministically to a 1-based frame index [1, frameCount].
 */
export function progressToFrameIndex(progress: number, frameCount: number): number {
  if (frameCount <= 1) return 1;
  const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  return Math.min(frameCount, Math.max(1, Math.round(clamped * (frameCount - 1)) + 1));
}

export function serializePropertyFilters(filters: PropertyFilterParams): string {
  const params = new URLSearchParams();
  if (filters.q?.trim()) params.set("q", filters.q.trim());
  if (filters.city?.trim()) params.set("city", filters.city.trim());
  if (filters.locality?.trim()) params.set("locality", filters.locality.trim());
  if (filters.intent) params.set("intent", filters.intent);
  if (filters.type) params.set("type", filters.type);
  if (filters.minPrice && filters.minPrice > 0) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice && filters.maxPrice > 0) params.set("maxPrice", String(filters.maxPrice));
  if (filters.bedrooms && filters.bedrooms > 0) params.set("bedrooms", String(filters.bedrooms));
  if (filters.bathrooms && filters.bathrooms > 0) params.set("bathrooms", String(filters.bathrooms));
  if (filters.minArea && filters.minArea > 0) params.set("minArea", String(filters.minArea));
  if (filters.areaUnit) params.set("areaUnit", filters.areaUnit);
  if (filters.verifiedOnly) params.set("verifiedOnly", "1");
  if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  return params.toString();
}

export function parsePropertyFilters(
  searchParams: URLSearchParams | Record<string, string | string[] | undefined>,
): PropertyFilterParams {
  const getVal = (key: string): string | undefined => {
    if (searchParams instanceof URLSearchParams) {
      return searchParams.get(key) ?? undefined;
    }
    const raw = searchParams[key];
    return Array.isArray(raw) ? raw[0] : raw;
  };

  const num = (key: string): number | undefined => {
    const v = getVal(key);
    if (!v) return undefined;
    const parsed = Number(v);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
  };

  const intentRaw = getVal("intent");
  const intent = PROPERTY_INTENTS.includes(intentRaw as PropertyIntent)
    ? (intentRaw as PropertyIntent)
    : "";

  const typeRaw = getVal("type");
  const type = PROPERTY_TYPES.includes(typeRaw as PropertyType)
    ? (typeRaw as PropertyType)
    : "";

  const unitRaw = getVal("areaUnit");
  const areaUnit = AREA_UNITS.includes(unitRaw as AreaUnit)
    ? (unitRaw as AreaUnit)
    : "";

  const sortRaw = getVal("sort");
  const sort =
    sortRaw === "price_asc" || sortRaw === "price_desc" || sortRaw === "size_desc"
      ? sortRaw
      : "newest";

  return {
    q: getVal("q")?.trim() || undefined,
    city: getVal("city")?.trim() || undefined,
    locality: getVal("locality")?.trim() || undefined,
    intent,
    type,
    minPrice: num("minPrice"),
    maxPrice: num("maxPrice"),
    bedrooms: num("bedrooms"),
    bathrooms: num("bathrooms"),
    minArea: num("minArea"),
    areaUnit,
    verifiedOnly: getVal("verifiedOnly") === "1" || getVal("verifiedOnly") === "true",
    sort,
    page: Math.max(1, num("page") ?? 1),
    pageSize: Math.min(24, Math.max(1, num("pageSize") ?? 9)),
  };
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

export function isValidPropertyStatusTransition(
  from: PropertyStatus,
  to: PropertyStatus,
): boolean {
  if (from === to) return true;
  const allowed: Record<PropertyStatus, PropertyStatus[]> = {
    draft: ["pending", "published", "archived"],
    pending: ["published", "draft", "archived"],
    published: ["reserved", "sold", "rented", "draft", "archived"],
    reserved: ["published", "sold", "rented", "archived"],
    sold: ["archived", "published"],
    rented: ["archived", "published"],
    archived: ["draft", "pending"],
  };
  return allowed[from]?.includes(to) ?? false;
}
