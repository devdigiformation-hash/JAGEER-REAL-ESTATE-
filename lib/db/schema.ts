import {
  bigint,
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export interface LeadNoteItem {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  status?: string;
}

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role").notNull().default("customer"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)],
);

export const agents = pgTable(
  "agents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    roleTitle: text("role_title").notNull(),
    city: text("city").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    bio: text("bio").notNull(),
    languages: text("languages").notNull().default("English, Urdu"),
    photoUrl: text("photo_url"),
    isDemo: boolean("is_demo").notNull().default(true),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("agents_slug_idx").on(t.slug)],
);

export const properties = pgTable(
  "properties",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    listingCode: text("listing_code").notNull(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    propertyType: text("property_type").notNull(),
    intent: text("intent").notNull(),
    status: text("status").notNull().default("draft"),
    description: text("description").notNull(),
    city: text("city").notNull(),
    locality: text("locality").notNull(),
    preciseAddress: text("precise_address"),
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),
    pricePkr: bigint("price_pkr", { mode: "number" }).notNull(),
    rentalPeriod: text("rental_period"),
    maintenanceFeePkr: integer("maintenance_fee_pkr"),
    isNegotiable: boolean("is_negotiable").notNull().default(true),
    areaValue: doublePrecision("area_value").notNull(),
    areaUnit: text("area_unit").notNull(),
    coveredAreaSqft: integer("covered_area_sqft"),
    bedrooms: integer("bedrooms").notNull().default(0),
    bathrooms: integer("bathrooms").notNull().default(0),
    parkingSpaces: integer("parking_spaces").notNull().default(0),
    furnishing: text("furnishing").notNull().default("unfurnished"),
    utilities: jsonb("utilities").$type<string[]>().notNull().default([]),
    amenities: jsonb("amenities").$type<string[]>().notNull().default([]),
    gallery: jsonb("gallery").$type<string[]>().notNull().default([]),
    videoTourUrl: text("video_tour_url"),
    floorPlanUrl: text("floor_plan_url"),
    verificationStatus: text("verification_status").notNull().default("demo"),
    isDemo: boolean("is_demo").notNull().default(true),
    isFeatured: boolean("is_featured").notNull().default(false),
    agentId: uuid("agent_id").references(() => agents.id, { onDelete: "set null" }),
    submittedByUserId: uuid("submitted_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    ownerName: text("owner_name"),
    ownerPhone: text("owner_phone"),
    moderationNotes: text("moderation_notes"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("properties_slug_idx").on(t.slug),
    uniqueIndex("properties_code_idx").on(t.listingCode),
    index("properties_status_intent_idx").on(t.status, t.intent),
    index("properties_city_type_idx").on(t.city, t.propertyType),
    index("properties_agent_idx").on(t.agentId),
  ],
);

export const savedProperties = pgTable(
  "saved_properties",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("saved_user_prop_idx").on(t.userId, t.propertyId)],
);

export const savedSearches = pgTable(
  "saved_searches",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    queryString: text("query_string").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("saved_searches_user_idx").on(t.userId)],
);

export const enquiries = pgTable(
  "enquiries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    referenceCode: text("reference_code").notNull(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    propertyId: uuid("property_id").references(() => properties.id, {
      onDelete: "set null",
    }),
    assignedAgentId: uuid("assigned_agent_id").references(() => agents.id, {
      onDelete: "set null",
    }),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone").notNull(),
    subject: text("subject").notNull(),
    message: text("message").notNull(),
    source: text("source").notNull().default("web"),
    leadStatus: text("lead_status").notNull().default("new"),
    notes: jsonb("notes").$type<LeadNoteItem[]>().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("enquiries_ref_idx").on(t.referenceCode),
    index("enquiries_status_idx").on(t.leadStatus),
    index("enquiries_user_idx").on(t.userId),
    index("enquiries_property_idx").on(t.propertyId),
  ],
);

export const visits = pgTable(
  "visits",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    referenceCode: text("reference_code").notNull(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    agentId: uuid("agent_id").references(() => agents.id, { onDelete: "set null" }),
    visitorName: text("visitor_name").notNull(),
    visitorPhone: text("visitor_phone").notNull(),
    visitorEmail: text("visitor_email").notNull(),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
    slotKey: text("slot_key").notNull(),
    status: text("status").notNull().default("requested"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("visits_ref_idx").on(t.referenceCode),
    index("visits_slot_idx").on(t.propertyId, t.slotKey, t.status),
    index("visits_user_idx").on(t.userId),
  ],
);

export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  agencyName: text("agency_name").notNull().default("Jageer Real Estate"),
  phone: text("phone").notNull().default("0316-4467464"),
  whatsappUrl: text("whatsapp_url").notNull().default("https://wa.me/digiformationltd"),
  whatsappFallbackUrl: text("whatsapp_fallback_url")
    .notNull()
    .default("https://wa.me/923164467464"),
  email: text("email").notNull().default("info@digiformation.co.uk"),
  officeAddress: text("office_address").notNull().default("Address to be confirmed"),
  isConceptMode: boolean("is_concept_mode").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    actorUserId: uuid("actor_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    actorEmail: text("actor_email").notNull(),
    actorRole: text("actor_role").notNull(),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    details: jsonb("details").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("audit_created_idx").on(t.createdAt)],
);
