import { z } from "zod";
import {
  AREA_UNITS,
  LEAD_STATUSES,
  PROPERTY_INTENTS,
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
  VISIT_STATUSES,
} from "./formatters";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(80),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(9, "Enter a valid Pakistani phone number")
    .max(20)
    .regex(/^[+0-9\-\s()]+$/, "Invalid phone number format"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export const enquirySchema = z.object({
  propertyId: z.string().uuid().optional().nullable(),
  customerName: z.string().trim().min(2, "Your name is required").max(80),
  customerEmail: z.string().trim().email("Enter a valid email address"),
  customerPhone: z
    .string()
    .trim()
    .min(9, "Enter a valid phone number")
    .max(20)
    .regex(/^[+0-9\-\s()]+$/, "Invalid phone number format"),
  subject: z.string().trim().min(3, "Subject is required").max(140),
  message: z.string().trim().min(10, "Please include at least 10 characters").max(2000),
  source: z
    .enum(["web", "property_page", "whatsapp_intent", "mobile_app", "sell_submission"])
    .optional(),
});

export const visitBookingSchema = z.object({
  propertyId: z.string().uuid("Please select a property"),
  visitorName: z.string().trim().min(2, "Full name is required").max(80),
  visitorPhone: z
    .string()
    .trim()
    .min(9, "Valid contact phone is required")
    .max(20)
    .regex(/^[+0-9\-\s()]+$/, "Invalid phone number format"),
  visitorEmail: z.string().trim().email("Valid email address is required"),
  scheduledAt: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Please choose a valid date and time",
  }),
  notes: z.string().trim().max(800).optional(),
});

export const ownerSubmissionSchema = z.object({
  title: z.string().trim().min(5, "Property title is required").max(140),
  propertyType: z.enum(PROPERTY_TYPES),
  intent: z.enum(PROPERTY_INTENTS),
  city: z.string().trim().min(2, "City is required").max(60),
  locality: z.string().trim().min(2, "Sector / locality is required").max(100),
  pricePkr: z.coerce.number().int().positive("Price in PKR must be positive"),
  rentalPeriod: z.enum(["monthly", "yearly"]).optional().nullable(),
  areaValue: z.coerce.number().positive("Area value must be positive"),
  areaUnit: z.enum(AREA_UNITS),
  bedrooms: z.coerce.number().int().min(0).max(20).default(0),
  bathrooms: z.coerce.number().int().min(0).max(20).default(0),
  description: z.string().trim().min(20, "Provide at least 20 characters describing the property").max(3000),
  ownerName: z.string().trim().min(2, "Owner name is required").max(80),
  ownerPhone: z.string().trim().min(9, "Valid phone number is required").max(20),
  gallery: z.array(z.string().trim().min(1)).max(8).optional(),
});

export const adminPropertySchema = z.object({
  title: z.string().trim().min(5).max(160),
  propertyType: z.enum(PROPERTY_TYPES),
  intent: z.enum(PROPERTY_INTENTS),
  status: z.enum(PROPERTY_STATUSES).default("draft"),
  description: z.string().trim().min(15).max(4000),
  city: z.string().trim().min(2).max(60),
  locality: z.string().trim().min(2).max(120),
  preciseAddress: z.string().trim().max(240).optional().nullable(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  pricePkr: z.coerce.number().int().positive(),
  rentalPeriod: z.enum(["monthly", "yearly"]).optional().nullable(),
  maintenanceFeePkr: z.coerce.number().int().min(0).optional().nullable(),
  isNegotiable: z.boolean().default(true),
  areaValue: z.coerce.number().positive(),
  areaUnit: z.enum(AREA_UNITS),
  coveredAreaSqft: z.coerce.number().int().positive().optional().nullable(),
  bedrooms: z.coerce.number().int().min(0).max(30).default(0),
  bathrooms: z.coerce.number().int().min(0).max(30).default(0),
  parkingSpaces: z.coerce.number().int().min(0).max(20).default(0),
  furnishing: z.enum(["unfurnished", "semi-furnished", "furnished"]).default("unfurnished"),
  utilities: z.array(z.string()).default([]),
  amenities: z.array(z.string()).default([]),
  gallery: z.array(z.string()).default([]),
  verificationStatus: z.enum(["demo", "unverified", "verified"]).default("demo"),
  isDemo: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  agentId: z.string().uuid().optional().nullable(),
  moderationNotes: z.string().trim().max(500).optional().nullable(),
});

export const leadUpdateSchema = z.object({
  leadStatus: z.enum(LEAD_STATUSES).optional(),
  assignedAgentId: z.string().uuid().optional().nullable(),
  note: z.string().trim().min(1).max(1000).optional(),
});

export const visitUpdateSchema = z.object({
  status: z.enum(VISIT_STATUSES).optional(),
  scheduledAt: z
    .string()
    .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date")
    .optional(),
  agentId: z.string().uuid().optional().nullable(),
  notes: z.string().trim().max(800).optional(),
});

export const settingsUpdateSchema = z.object({
  agencyName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(7).max(30),
  whatsappUrl: z.string().trim().url(),
  whatsappFallbackUrl: z.string().trim().url(),
  email: z.string().trim().email(),
  officeAddress: z.string().trim().min(3).max(200),
  isConceptMode: z.boolean(),
});
