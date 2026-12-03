import type { LeadNoteItem } from "./schema";

export interface SeedAgent {
  slug: string;
  name: string;
  roleTitle: string;
  city: string;
  phone: string;
  email: string;
  bio: string;
  languages: string;
  photoUrl: string;
  isDemo: boolean;
}

export interface SeedProperty {
  listingCode: string;
  slug: string;
  title: string;
  propertyType: "house" | "apartment" | "plot" | "shop" | "office" | "commercial";
  intent: "buy" | "rent";
  status: "published" | "pending" | "reserved";
  description: string;
  city: string;
  locality: string;
  pricePkr: number;
  rentalPeriod: "monthly" | "yearly" | null;
  maintenanceFeePkr: number | null;
  isNegotiable: boolean;
  areaValue: number;
  areaUnit: "marla" | "kanal" | "sqft";
  coveredAreaSqft: number | null;
  bedrooms: number;
  bathrooms: number;
  parkingSpaces: number;
  furnishing: "unfurnished" | "semi-furnished" | "furnished";
  utilities: string[];
  amenities: string[];
  gallery: string[];
  videoTourUrl: string | null;
  floorPlanUrl: string | null;
  verificationStatus: "demo";
  isDemo: true;
  isFeatured: boolean;
  agentSlug: string;
}

export const SEED_AGENTS: SeedAgent[] = [
  {
    slug: "hamza-tariq-demo",
    name: "Hamza Tariq (Demo Advisor)",
    roleTitle: "Senior Residential Advisor — Concept Profile",
    city: "Lahore",
    phone: "0316-4467464",
    email: "info@digiformation.co.uk",
    bio: "Illustrative residential advisor profile for DHA and Gulberg family homes, private viewings, and documentation guidance.",
    languages: "English, Urdu, Punjabi",
    photoUrl: "/media/jageer/stills/agent-consulting.jpg",
    isDemo: true,
  },
  {
    slug: "bilal-mehmood-demo",
    name: "Bilal Mehmood (Demo Advisor)",
    roleTitle: "Plots & Commercial Desk — Concept Profile",
    city: "Islamabad",
    phone: "0316-4467464",
    email: "info@digiformation.co.uk",
    bio: "Illustrative commercial and residential plot specialist covering Islamabad sectors, Rawalpindi corporate avenues, and retail spaces.",
    languages: "English, Urdu",
    photoUrl: "/media/jageer/stills/office-consultation.jpg",
    isDemo: true,
  },
];

export const SEED_PROPERTIES: SeedProperty[] = [
  {
    listingCode: "JGR-1001",
    slug: "dha-phase-6-modern-stone-residence-lahore",
    title: "1 Kanal Modern Stone & Glass Residence (Demo Listing)",
    propertyType: "house",
    intent: "buy",
    status: "published",
    description:
      "Illustrative concept listing featuring a contemporary two-story Pakistani facade with stone cladding, tempered-glass terrace railings, landscaped lawn, double kitchen layout, and bright garden-facing living quarters.",
    city: "Lahore",
    locality: "DHA Phase 6",
    pricePkr: 92500000,
    rentalPeriod: null,
    maintenanceFeePkr: 18000,
    isNegotiable: true,
    areaValue: 1,
    areaUnit: "kanal",
    coveredAreaSqft: 4650,
    bedrooms: 5,
    bathrooms: 6,
    parkingSpaces: 3,
    furnishing: "semi-furnished",
    utilities: ["Electricity (3-Phase)", "Sui Gas Provision", "Filtered Water", "Fiber Internet"],
    amenities: ["Landscaped Front Lawn", "Double Kitchen", "Servant Quarter", "Glass Balconies", "Covered Car Porch"],
    gallery: [
      "/media/jageer/stills/house-exterior.jpg",
      "/media/jageer/stills/house-kitchen.jpg",
      "/media/jageer/stills/house-living.jpg",
      "/media/jageer/stills/house-driveway.jpg",
    ],
    videoTourUrl: "/media/jageer/scene-02-viewing/source.mp4",
    floorPlanUrl: "/media/jageer/illustrations/floorplan-1kanal.svg",
    verificationStatus: "demo",
    isDemo: true,
    isFeatured: true,
    agentSlug: "hamza-tariq-demo",
  },
  {
    listingCode: "JGR-1002",
    slug: "gulberg-iii-courtyard-family-villa-rent-lahore",
    title: "10 Marla Garden-View Residence for Rent (Demo Listing)",
    propertyType: "house",
    intent: "rent",
    status: "published",
    description:
      "Illustrative family rental concept in Gulberg III featuring sunlit sliding windows, modular kitchen cabinetry, marble-finished reception lounge, and shaded driveway access.",
    city: "Lahore",
    locality: "Gulberg III",
    pricePkr: 420000,
    rentalPeriod: "monthly",
    maintenanceFeePkr: 12000,
    isNegotiable: true,
    areaValue: 10,
    areaUnit: "marla",
    coveredAreaSqft: 2950,
    bedrooms: 4,
    bathrooms: 4,
    parkingSpaces: 2,
    furnishing: "semi-furnished",
    utilities: ["Electricity", "Backup Generator Ready", "Water Supply", "Fiber Ready"],
    amenities: ["Garden Patio", "Study Alcove", "Fitted Wardrobes", "Gated Street Access"],
    gallery: [
      "/media/jageer/stills/house-living.jpg",
      "/media/jageer/stills/house-kitchen.jpg",
      "/media/jageer/stills/house-exterior.jpg",
    ],
    videoTourUrl: "/media/jageer/scene-02-viewing/source.mp4",
    floorPlanUrl: "/media/jageer/illustrations/floorplan-10marla.svg",
    verificationStatus: "demo",
    isDemo: true,
    isFeatured: true,
    agentSlug: "hamza-tariq-demo",
  },
  {
    listingCode: "JGR-1003",
    slug: "f-7-executive-apartment-islamabad",
    title: "Margalla-Facing 3-Bed Executive Apartment (Demo Listing)",
    propertyType: "apartment",
    intent: "buy",
    status: "published",
    description:
      "Illustrative modern residence layout designed for urban executives in Islamabad. Bright open-plan kitchen, private terrace seating, dedicated basement parking, and concierge lobby reception.",
    city: "Islamabad",
    locality: "Sector F-7",
    pricePkr: 56000000,
    rentalPeriod: null,
    maintenanceFeePkr: 24000,
    isNegotiable: true,
    areaValue: 2450,
    areaUnit: "sqft",
    coveredAreaSqft: 2450,
    bedrooms: 3,
    bathrooms: 3,
    parkingSpaces: 2,
    furnishing: "furnished",
    utilities: ["Electricity", "Central Cooling & Heating", "High-Speed Fiber", "Water Filtration"],
    amenities: ["Concierge Lobby", "Elevator Access", "Basement Parking", "24/7 Security Desk"],
    gallery: [
      "/media/jageer/stills/house-kitchen.jpg",
      "/media/jageer/stills/house-living.jpg",
      "/media/jageer/stills/office-interior.jpg",
    ],
    videoTourUrl: null,
    floorPlanUrl: "/media/jageer/illustrations/floorplan-10marla.svg",
    verificationStatus: "demo",
    isDemo: true,
    isFeatured: true,
    agentSlug: "bilal-mehmood-demo",
  },
  {
    listingCode: "JGR-1004",
    slug: "clifton-block-4-serviced-apartment-rent-karachi",
    title: "2-Bedroom Contemporary Serviced Apartment (Demo Listing)",
    propertyType: "apartment",
    intent: "rent",
    status: "published",
    description:
      "Illustrative coastal-city corporate apartment with clean minimalist interiors, fitted kitchen appliances, standby power provisioning, and controlled building entry.",
    city: "Karachi",
    locality: "Clifton Block 4",
    pricePkr: 245000,
    rentalPeriod: "monthly",
    maintenanceFeePkr: 15000,
    isNegotiable: false,
    areaValue: 1680,
    areaUnit: "sqft",
    coveredAreaSqft: 1680,
    bedrooms: 2,
    bathrooms: 2,
    parkingSpaces: 1,
    furnishing: "furnished",
    utilities: ["Electricity", "Standby Generator", "Sweet Water Line", "Fiber Ready"],
    amenities: ["Keycard Lobby", "Reserved Parking", "Modular Kitchen", "Balcony"],
    gallery: [
      "/media/jageer/stills/house-living.jpg",
      "/media/jageer/stills/office-consultation.jpg",
    ],
    videoTourUrl: null,
    floorPlanUrl: null,
    verificationStatus: "demo",
    isDemo: true,
    isFeatured: false,
    agentSlug: "bilal-mehmood-demo",
  },
  {
    listingCode: "JGR-1005",
    slug: "blue-area-corporate-office-suite-islamabad",
    title: "Executive Marble-Finished Corporate Office Suite (Demo Listing)",
    propertyType: "office",
    intent: "rent",
    status: "published",
    description:
      "Illustrative corporate suite modeled after modern Pakistani advisory offices: illuminated reception counter, acoustic wood-slat boardroom, glass partitions, and client consultation lounge.",
    city: "Islamabad",
    locality: "Blue Area Jinnah Avenue",
    pricePkr: 580000,
    rentalPeriod: "monthly",
    maintenanceFeePkr: 35000,
    isNegotiable: true,
    areaValue: 3200,
    areaUnit: "sqft",
    coveredAreaSqft: 3200,
    bedrooms: 0,
    bathrooms: 3,
    parkingSpaces: 4,
    furnishing: "furnished",
    utilities: ["Dual Fiber ISP", "3-Phase Power + Backup", "HVAC"],
    amenities: ["Reception Desk", "Boardroom", "Glass Cabins", "Client Lounge", "Fire Safety"],
    gallery: [
      "/media/jageer/stills/office-interior.jpg",
      "/media/jageer/stills/office-consultation.jpg",
      "/media/jageer/stills/office-storefront.jpg",
    ],
    videoTourUrl: "/media/jageer/scene-01-office/source.mp4",
    floorPlanUrl: "/media/jageer/illustrations/commercial-office.svg",
    verificationStatus: "demo",
    isDemo: true,
    isFeatured: true,
    agentSlug: "bilal-mehmood-demo",
  },
  {
    listingCode: "JGR-1006",
    slug: "bahria-town-phase-7-commercial-showroom-rawalpindi",
    title: "Corner Boulevard Commercial Showroom & Office (Demo Listing)",
    propertyType: "shop",
    intent: "buy",
    status: "published",
    description:
      "Illustrative high-visibility ground + mezzanine commercial retail concept with full-height tempered glass frontage, illuminated fascia signage capability, and customer forecourt.",
    city: "Rawalpindi",
    locality: "Bahria Town Phase 7",
    pricePkr: 74000000,
    rentalPeriod: null,
    maintenanceFeePkr: 20000,
    isNegotiable: true,
    areaValue: 8,
    areaUnit: "marla",
    coveredAreaSqft: 3800,
    bedrooms: 0,
    bathrooms: 2,
    parkingSpaces: 6,
    furnishing: "semi-furnished",
    utilities: ["Commercial 3-Phase Meter", "Water", "Fiber Ducting"],
    amenities: ["Full Glass Frontage", "Mezzanine Lounge", "Customer Parking Bay", "Fascia Signage Ready"],
    gallery: [
      "/media/jageer/stills/office-storefront.jpg",
      "/media/jageer/stills/office-interior.jpg",
      "/media/jageer/illustrations/commercial-office.svg",
    ],
    videoTourUrl: "/media/jageer/scene-01-office/source.mp4",
    floorPlanUrl: "/media/jageer/illustrations/commercial-office.svg",
    verificationStatus: "demo",
    isDemo: true,
    isFeatured: false,
    agentSlug: "bilal-mehmood-demo",
  },
  {
    listingCode: "JGR-1007",
    slug: "dha-phase-8-residential-corner-plot-lahore",
    title: "1 Kanal Level Corner Residential Plot (Demo Listing)",
    propertyType: "plot",
    intent: "buy",
    status: "published",
    description:
      "Illustrative 50x90 ft corner residential plot concept in a developed avenue setting with underground utilities, park proximity, and ready possession site dimensions.",
    city: "Lahore",
    locality: "DHA Phase 8",
    pricePkr: 64000000,
    rentalPeriod: null,
    maintenanceFeePkr: null,
    isNegotiable: true,
    areaValue: 1,
    areaUnit: "kanal",
    coveredAreaSqft: null,
    bedrooms: 0,
    bathrooms: 0,
    parkingSpaces: 0,
    furnishing: "unfurnished",
    utilities: ["Underground Electricity", "Sewerage", "Water Mains", "Fiber Duct"],
    amenities: ["Corner Orientation", "50x90 Standard Dimensions", "Wide Avenue", "Near Park"],
    gallery: [
      "/media/jageer/illustrations/plot-1kanal.svg",
      "/media/jageer/stills/house-driveway.jpg",
    ],
    videoTourUrl: null,
    floorPlanUrl: "/media/jageer/illustrations/plot-1kanal.svg",
    verificationStatus: "demo",
    isDemo: true,
    isFeatured: true,
    agentSlug: "hamza-tariq-demo",
  },
  {
    listingCode: "JGR-1008",
    slug: "dha-phase-2-commercial-plot-islamabad",
    title: "10 Marla Commercial Boulevard Plot (Demo Listing)",
    propertyType: "commercial",
    intent: "buy",
    status: "published",
    description:
      "Illustrative mixed-use commercial plot suitable for retail ground floor plus multi-story corporate offices, modeled with open front service lane and rear loading clearance.",
    city: "Islamabad",
    locality: "DHA Phase 2",
    pricePkr: 88000000,
    rentalPeriod: null,
    maintenanceFeePkr: null,
    isNegotiable: true,
    areaValue: 10,
    areaUnit: "marla",
    coveredAreaSqft: null,
    bedrooms: 0,
    bathrooms: 0,
    parkingSpaces: 0,
    furnishing: "unfurnished",
    utilities: ["Commercial Power Grid", "Water Supply", "Fiber Corridor"],
    amenities: ["Boulevard Frontage", "Multi-Story Commercial Zone", "Dedicated Parking Plaza Access"],
    gallery: [
      "/media/jageer/illustrations/plot-commercial.svg",
      "/media/jageer/stills/office-storefront.jpg",
    ],
    videoTourUrl: null,
    floorPlanUrl: "/media/jageer/illustrations/plot-commercial.svg",
    verificationStatus: "demo",
    isDemo: true,
    isFeatured: false,
    agentSlug: "bilal-mehmood-demo",
  },
  {
    listingCode: "JGR-1009",
    slug: "wapda-town-phase-1-family-home-lahore",
    title: "10 Marla Contemporary Double-Unit House (Demo Listing)",
    propertyType: "house",
    intent: "buy",
    status: "published",
    description:
      "Illustrative double-unit family residence in Lahore featuring separate ground and upper floor living zones, sunlit stairwell, tiled car porch, and modern kitchen fixtures.",
    city: "Lahore",
    locality: "Wapda Town Phase 1",
    pricePkr: 46500000,
    rentalPeriod: null,
    maintenanceFeePkr: 6000,
    isNegotiable: true,
    areaValue: 10,
    areaUnit: "marla",
    coveredAreaSqft: 3250,
    bedrooms: 5,
    bathrooms: 5,
    parkingSpaces: 2,
    furnishing: "unfurnished",
    utilities: ["Dual Meters", "Sui Gas Provision", "Water Bore + Society Line"],
    amenities: ["Double Unit Layout", "Tiled Terrace", "Store Room", "Powder Room"],
    gallery: [
      "/media/jageer/stills/house-driveway.jpg",
      "/media/jageer/stills/house-kitchen.jpg",
      "/media/jageer/stills/house-living.jpg",
    ],
    videoTourUrl: "/media/jageer/scene-02-viewing/source.mp4",
    floorPlanUrl: "/media/jageer/illustrations/floorplan-10marla.svg",
    verificationStatus: "demo",
    isDemo: true,
    isFeatured: false,
    agentSlug: "hamza-tariq-demo",
  },
  {
    listingCode: "JGR-1010",
    slug: "model-town-executive-office-floor-multan",
    title: "2,200 sq ft Commercial Office Floor (Demo Listing)",
    propertyType: "commercial",
    intent: "rent",
    status: "reserved",
    description:
      "Illustrative corporate workspace floor for consultancy, architectural studio, or regional sales office with meeting room partitioning and reception signage wall.",
    city: "Multan",
    locality: "Model Town",
    pricePkr: 290000,
    rentalPeriod: "monthly",
    maintenanceFeePkr: 14000,
    isNegotiable: true,
    areaValue: 2200,
    areaUnit: "sqft",
    coveredAreaSqft: 2200,
    bedrooms: 0,
    bathrooms: 2,
    parkingSpaces: 3,
    furnishing: "semi-furnished",
    utilities: ["3-Phase Power", "Water", "Fiber Ready"],
    amenities: ["Conference Room", "Marble Reception", "Pantry", "Dedicated Stairs + Lift"],
    gallery: [
      "/media/jageer/stills/office-consultation.jpg",
      "/media/jageer/stills/office-interior.jpg",
    ],
    videoTourUrl: null,
    floorPlanUrl: "/media/jageer/illustrations/commercial-office.svg",
    verificationStatus: "demo",
    isDemo: true,
    isFeatured: false,
    agentSlug: "bilal-mehmood-demo",
  },
];

export const SEED_ENQUIRY_NOTES: LeadNoteItem[] = [
  {
    id: "note-init-1",
    author: "System Seed",
    text: "Illustrative enquiry created for portfolio pipeline demonstration.",
    createdAt: "2026-11-28T09:30:00.000Z",
    status: "new",
  },
];
