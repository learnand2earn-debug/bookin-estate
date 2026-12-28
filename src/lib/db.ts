import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import type {
  Booking,
  ContactMessage,
  Experience,
  Property,
  Review,
  StoreData,
  User,
  WebsiteSettings,
} from "@/types";
import { datesOverlap } from "@/lib/utils";

const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), "w-holdings-data")
  : path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

const globalForStore = globalThis as unknown as {
  __wholdingsStore?: StoreData;
};

export function isDemoMode(): boolean {
  return !process.env.DATABASE_URL && !process.env.NEXT_PUBLIC_SUPABASE_URL;
}

function hashSeedPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function createInitialStore(): StoreData {
  const now = new Date().toISOString();

  const properties: Property[] = [
    {
      id: "prop-nathia-retreat",
      slug: "nathia-gali-mountain-retreat",
      name: "Nathia Gali Mountain Retreat",
      destination: "Nathia Gali",
      category: "Mountain Resorts",
      shortDescription:
        "Architectural stone-and-cedar sanctuary framed by towering Himalayan pines and panoramic valley mist.",
      description:
        "Perched along a serene ridge in Nathia Gali, this architectural mountain retreat pairs hand-laid local stone with warm cedar interiors, expansive viewing decks, and private hearthside suites. Designed for discerning travelers seeking tranquility, crisp alpine air, and bespoke hospitality.",
      pricePerNight: 68000,
      cleaningFee: 4500,
      taxPercent: 16,
      maxGuests: 6,
      bedrooms: 3,
      bathrooms: 3,
      totalRooms: 4,
      amenities: [
        "Free WiFi",
        "Mountain View",
        "Heating",
        "Hot Water",
        "Free Parking",
        "Restaurant",
        "Room Service",
        "Balcony",
        "Fireplace",
        "Garden",
        "Security",
      ],
      images: [
        {
          id: "img-ng-1",
          url: "/images/hero-nathia-gali.jpg",
          alt: "Nathia Gali Mountain Retreat exterior surrounded by pine trees",
          isPrimary: true,
        },
        {
          id: "img-ng-2",
          url: "/images/villa-interior.jpg",
          alt: "Warm cedar and stone living suite with fireplace",
        },
        {
          id: "img-ng-3",
          url: "/images/experience-bonfire.jpg",
          alt: "Evening bonfire lounge overlooking Galiyat peaks",
        },
      ],
      checkInTime: "14:00",
      checkOutTime: "12:00",
      houseRules: [
        "No smoking indoors; designated terrace areas available.",
        "Quiet hours observed from 11:00 PM to 7:00 AM.",
        "Valid government-issued ID required at check-in.",
        "Pets allowed only with prior written confirmation.",
      ],
      cancellationPolicy:
        "Free cancellation up to 72 hours prior to check-in. Cancellations within 72 hours incur a one-night charge.",
      cnicRequired: false,
      address: "Pine Ridge Road, Nathia Gali, Abbottabad, Khyber Pakhtunkhwa",
      latitude: 34.0729,
      longitude: 73.3812,
      availabilityStatus: "Available",
      isFeatured: true,
      isPublished: true,
      isDemoListing: false,
      createdAt: now,
    },
    {
      id: "prop-ayubia-villas",
      slug: "ayubia-luxury-villas",
      name: "Ayubia Luxury Villas",
      destination: "Ayubia",
      category: "Private Villas",
      shortDescription:
        "Secluded ridge-top timber and stone villas with sweeping views across Ayubia National Park.",
      description:
        "Set above misty deodar forests near Ayubia National Park, these private ridge-top villas offer uninterrupted sunset vistas, sunlit stone terraces, and refined alpine living rooms. Ideal for families and private groups seeking space, security, and tailored concierge service.",
      pricePerNight: 85000,
      cleaningFee: 6000,
      taxPercent: 16,
      maxGuests: 8,
      bedrooms: 4,
      bathrooms: 4,
      totalRooms: 3,
      amenities: [
        "Free WiFi",
        "Mountain View",
        "Heating",
        "Hot Water",
        "Free Parking",
        "Family Rooms",
        "Balcony",
        "Fireplace",
        "Garden",
        "Security",
      ],
      images: [
        {
          id: "img-ay-1",
          url: "/images/hero-ayubia.jpg",
          alt: "Ayubia Luxury Villas perched on a scenic ridge at sunset",
          isPrimary: true,
        },
        {
          id: "img-ay-2",
          url: "/images/villa-interior.jpg",
          alt: "Private villa lounge with panoramic mountain windows",
        },
        {
          id: "img-ay-3",
          url: "/images/dunga-gali-cottage.jpg",
          alt: "Terraced mountain garden and stone facade",
        },
      ],
      checkInTime: "15:00",
      checkOutTime: "12:00",
      houseRules: [
        "Registered guests only on villa premises after 10:00 PM.",
        "No unauthorized events or commercial photography.",
        "Wood-burning fireplace attended by villa staff upon request.",
      ],
      cancellationPolicy:
        "Free cancellation up to 5 days before arrival. 50% refund for cancellations between 2 and 5 days.",
      cnicRequired: true,
      address: "National Park Overlook, Ayubia, Galiyat, Khyber Pakhtunkhwa",
      latitude: 34.0289,
      longitude: 73.4017,
      availabilityStatus: "Available",
      isFeatured: true,
      isPublished: true,
      isDemoListing: false,
      createdAt: now,
    },
    {
      id: "prop-changla-resort",
      slug: "changla-gali-forest-resort",
      name: "Changla Gali Forest Resort",
      destination: "Changla Gali",
      category: "Luxury Chalets",
      shortDescription:
        "Twilight-lit cedar chalets tucked deep within ancient pine woodlands and starlit clearings.",
      description:
        "Surrounded by dense deodar and blue pine woodland in Changla Gali, this exclusive forest resort brings together elevated alpine architecture, fine mountain dining, and serene forest trails right outside your door.",
      pricePerNight: 56000,
      cleaningFee: 4000,
      taxPercent: 16,
      maxGuests: 4,
      bedrooms: 2,
      bathrooms: 2,
      totalRooms: 5,
      amenities: [
        "Free WiFi",
        "Mountain View",
        "Heating",
        "Hot Water",
        "Free Parking",
        "Restaurant",
        "Room Service",
        "Fireplace",
        "Security",
      ],
      images: [
        {
          id: "img-cg-1",
          url: "/images/hero-changla-gali.jpg",
          alt: "Changla Gali Forest Resort glowing warmly in twilight pine forest",
          isPrimary: true,
        },
        {
          id: "img-cg-2",
          url: "/images/experience-bonfire.jpg",
          alt: "Outdoor bonfire and candlelit mountain dining terrace",
        },
        {
          id: "img-cg-3",
          url: "/images/villa-interior.jpg",
          alt: "Luxury chalet interior with cedar ceiling beams",
        },
      ],
      checkInTime: "14:00",
      checkOutTime: "11:30",
      houseRules: [
        "Please respect the surrounding forest wildlife and flora.",
        "Open flames restricted to designated bonfire lounges.",
        "Check-in available 24/7 with advance arrival notice.",
      ],
      cancellationPolicy:
        "Free cancellation up to 48 hours before check-in. Non-refundable within 48 hours.",
      cnicRequired: false,
      address: "Deodar Crest Trail, Changla Gali, Khyber Pakhtunkhwa",
      latitude: 33.9912,
      longitude: 73.3848,
      availabilityStatus: "Limited",
      isFeatured: true,
      isPublished: true,
      isDemoListing: false,
      createdAt: now,
    },
    {
      id: "prop-dunga-cottages",
      slug: "dunga-gali-pine-cottages",
      name: "Dunga Gali Pine Cottages",
      destination: "Dunga Gali",
      category: "Family Cottages",
      shortDescription:
        "Warm stone-and-timber family cottages steps away from the scenic Pipeline Track.",
      description:
        "Crafted for unhurried family retreats in Dunga Gali, these heritage-inspired stone cottages feature manicured terraced gardens, sunlit balconies, and effortless access to the iconic pine forest walks of Galiyat.",
      pricePerNight: 48000,
      cleaningFee: 3500,
      taxPercent: 16,
      maxGuests: 6,
      bedrooms: 3,
      bathrooms: 2,
      totalRooms: 4,
      amenities: [
        "Free WiFi",
        "Mountain View",
        "Heating",
        "Hot Water",
        "Free Parking",
        "Family Rooms",
        "Balcony",
        "Garden",
        "Security",
      ],
      images: [
        {
          id: "img-dg-1",
          url: "/images/dunga-gali-cottage.jpg",
          alt: "Dunga Gali Pine Cottages overlooking Himalayan foothills",
          isPrimary: true,
        },
        {
          id: "img-dg-2",
          url: "/images/villa-interior.jpg",
          alt: "Cozy stone hearth family room",
        },
      ],
      checkInTime: "14:00",
      checkOutTime: "12:00",
      houseRules: [
        "Family-friendly environment; quiet hours after 10:30 PM.",
        "Complimentary private parking for up to 2 vehicles per cottage.",
      ],
      cancellationPolicy:
        "Free cancellation up to 72 hours before check-in.",
      cnicRequired: false,
      address: "Pipeline Track Avenue, Dunga Gali, Khyber Pakhtunkhwa",
      latitude: 34.0531,
      longitude: 73.4064,
      availabilityStatus: "Available",
      isFeatured: false,
      isPublished: true,
      isDemoListing: false,
      createdAt: now,
    },
    {
      id: "prop-khaira-chalets",
      slug: "khaira-gali-ridge-chalets",
      name: "Khaira Gali Ridge Chalets",
      destination: "Khaira Gali",
      category: "Holiday Homes",
      shortDescription:
        "Elevated alpine holiday residences with floor-to-ceiling cloud views and private hearths.",
      description:
        "Located along a tranquil ridge in Khaira Gali, these private holiday homes offer contemporary alpine comfort, wraparound decks, and crisp mountain mornings away from city bustle.",
      pricePerNight: 52000,
      cleaningFee: 3500,
      taxPercent: 16,
      maxGuests: 5,
      bedrooms: 2,
      bathrooms: 2,
      totalRooms: 3,
      amenities: [
        "Free WiFi",
        "Mountain View",
        "Heating",
        "Hot Water",
        "Free Parking",
        "Balcony",
        "Fireplace",
        "Security",
      ],
      images: [
        {
          id: "img-kg-1",
          url: "/images/villa-interior.jpg",
          alt: "Khaira Gali Ridge Chalet panoramic mountain living area",
          isPrimary: true,
        },
        {
          id: "img-kg-2",
          url: "/images/hero-ayubia.jpg",
          alt: "Ridge view at golden hour",
        },
      ],
      checkInTime: "14:00",
      checkOutTime: "12:00",
      houseRules: [
        "No smoking inside bedrooms or lounges.",
        "Children welcome; extra bedding available on request.",
      ],
      cancellationPolicy: "Free cancellation up to 48 hours before arrival.",
      cnicRequired: false,
      address: "Khaira Gali Scenic Loop, Galiyat, Khyber Pakhtunkhwa",
      latitude: 33.9781,
      longitude: 73.3958,
      availabilityStatus: "Available",
      isFeatured: false,
      isPublished: true,
      isDemoListing: false,
      createdAt: now,
    },
    {
      id: "prop-galiyat-grand",
      slug: "galiyat-crown-grand-hotel",
      name: "Galiyat Crown Grand Suites",
      destination: "Other Galiyat Locations",
      category: "Luxury Hotels",
      shortDescription:
        "Boutique mountain hotel suites with fine dining, concierge service, and panoramic cedar terraces.",
      description:
        "A refined boutique hotel concept in the heart of Galiyat offering full-service luxury suites, all-day mountain gastronomy, heated interiors, and attentive 24/7 guest support.",
      pricePerNight: 74000,
      cleaningFee: 0,
      taxPercent: 16,
      maxGuests: 4,
      bedrooms: 2,
      bathrooms: 2,
      totalRooms: 8,
      amenities: [
        "Free WiFi",
        "Mountain View",
        "Heating",
        "Hot Water",
        "Free Parking",
        "Restaurant",
        "Room Service",
        "Family Rooms",
        "Balcony",
        "Security",
      ],
      images: [
        {
          id: "img-gc-1",
          url: "/images/hero-nathia-gali.jpg",
          alt: "Galiyat Crown Grand Suites exterior facade",
          isPrimary: true,
        },
        {
          id: "img-gc-2",
          url: "/images/experience-bonfire.jpg",
          alt: "Evening dining terrace under mountain twilight",
        },
      ],
      checkInTime: "14:00",
      checkOutTime: "12:00",
      houseRules: [
        "Complimentary breakfast included for registered guests.",
        "24-hour front desk and concierge assistance.",
      ],
      cancellationPolicy:
        "Free cancellation up to 72 hours prior to check-in.",
      cnicRequired: false,
      address: "Upper Galiyat Boulevard, Khyber Pakhtunkhwa",
      latitude: 34.041,
      longitude: 73.392,
      availabilityStatus: "Available",
      isFeatured: false,
      isPublished: true,
      isDemoListing: false,
      createdAt: now,
    },
  ];

  const experiences: Experience[] = [
    {
      id: "exp-hiking",
      title: "Guided Mountain Hiking",
      category: "Mountain Hiking",
      location: "Mushkpuri & Miranjani Trails",
      duration: "Half Day · 4–5 Hours",
      description:
        "Ascend cedar-shaded ridges to panoramic alpine meadows with experienced local trail guides and curated mountain refreshments.",
      imageUrl: "/images/hero-nathia-gali.jpg",
      isFeatured: true,
      isPublished: true,
    },
    {
      id: "exp-nature-walks",
      title: "Pine Forest Nature Walks",
      category: "Nature Walks",
      location: "Dunga Gali Pipeline Track",
      duration: "2–3 Hours",
      description:
        "Stroll along historic forest pathways enveloped in pine scent, birdsong, and gentle valley mist at your own unhurried pace.",
      imageUrl: "/images/dunga-gali-cottage.jpg",
      isFeatured: true,
      isPublished: true,
    },
    {
      id: "exp-bonfire",
      title: "Starlit Bonfire & Mountain Dining",
      category: "Bonfire Experiences",
      location: "Private Estate Terraces",
      duration: "Evening · 3 Hours",
      description:
        "Gather around a stone hearth beneath the Galiyat night sky with artisanal grilled cuisine, Kashmiri chai, and warm brass lantern light.",
      imageUrl: "/images/experience-bonfire.jpg",
      isFeatured: true,
      isPublished: true,
    },
    {
      id: "exp-photography",
      title: "Golden Hour Scenic Photography",
      category: "Scenic Photography",
      location: "Ayubia & Changla Gali Ridges",
      duration: "Sunrise or Sunset · 2.5 Hours",
      description:
        "Capture drifting valley clouds, golden cedar canopies, and dramatic Himalayan silhouettes from secluded vantage points.",
      imageUrl: "/images/hero-ayubia.jpg",
      isFeatured: false,
      isPublished: true,
    },
    {
      id: "exp-family",
      title: "Bespoke Family Retreats",
      category: "Family Retreats",
      location: "Nathia Gali & Dunga Gali",
      duration: "Full Day",
      description:
        "Curated multi-generational itineraries combining gentle nature trails, lawn picnics, indoor hearth games, and private chef meals.",
      imageUrl: "/images/villa-interior.jpg",
      isFeatured: false,
      isPublished: true,
    },
    {
      id: "exp-forest",
      title: "Twilight Forest Adventures",
      category: "Forest Adventures",
      location: "Changla Gali Deodar Reserve",
      duration: "3 Hours",
      description:
        "Explore quiet woodland trails, discover native mountain flora, and unwind with warm refreshments in a secluded forest clearing.",
      imageUrl: "/images/hero-changla-gali.jpg",
      isFeatured: false,
      isPublished: true,
    },
  ];

  const settings: WebsiteSettings = {
    brandName: "W HOLDINGS – GALIYAT ESTATES",
    tagline: "Luxury Mountain Hospitality in Galiyat",
    contactEmail: "reservations@wholdings-galiyat.example",
    contactPhone: "+92 300 0000000",
    whatsappNumber: "923000000000",
    officeAddress: "Galiyat Hospitality Office, Nathia Gali, Khyber Pakhtunkhwa, Pakistan",
    mapEmbedQuery: "Nathia Gali, Abbottabad, Khyber Pakhtunkhwa, Pakistan",
    currency: "PKR",
    defaultTaxPercent: 16,
    bookingPolicy:
      "All reservations are subject to server-side availability verification. Check-in begins at 2:00 PM and check-out is by 12:00 PM unless otherwise noted on the property page.",
    cancellationPolicy:
      "Standard free cancellation applies up to 72 hours prior to check-in. Individual properties may specify tailored cancellation terms.",
    socialLinks: {
      instagram: "https://instagram.com",
      facebook: "https://facebook.com",
      youtube: "https://youtube.com",
      linkedin: "https://linkedin.com",
    },
    paymentMethods: {
      payAtPropertyEnabled: true,
      bankTransferEnabled: true,
      bankDetails:
        "Configure verified corporate bank account details in Admin → Website Settings before accepting live transfers.",
      jazzCashConfigured: Boolean(
        process.env.JAZZCASH_MERCHANT_ID && process.env.JAZZCASH_INTEGRITY_SALT
      ),
      easypaisaConfigured: Boolean(
        process.env.EASYPAISA_STORE_ID && process.env.EASYPAISA_HASH_KEY
      ),
      cardGatewayConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
    },
    heroSlides: [
      {
        id: "slide-1",
        title: "Nathia Gali Mountain Retreat",
        subtitle: "Morning Mist & Cedar Sanctuary",
        location: "Nathia Gali",
        imageUrl: "/images/hero-nathia-gali.jpg",
        propertySlug: "nathia-gali-mountain-retreat",
      },
      {
        id: "slide-2",
        title: "Ayubia Luxury Villas",
        subtitle: "Sunset Ridges Over National Park",
        location: "Ayubia",
        imageUrl: "/images/hero-ayubia.jpg",
        propertySlug: "ayubia-luxury-villas",
      },
      {
        id: "slide-3",
        title: "Changla Gali Forest Resort",
        subtitle: "Twilight Pine Woodland Chalets",
        location: "Changla Gali",
        imageUrl: "/images/hero-changla-gali.jpg",
        propertySlug: "changla-gali-forest-resort",
      },
    ],
  };

  const users: User[] = [
    {
      id: "user-admin-demo",
      email: "admin@wholdings-demo.local",
      passwordHash: hashSeedPassword("Admin@12345"),
      role: "admin",
      fullName: "Estate Administrator",
      phone: "+92 300 0000001",
      emailVerified: true,
      createdAt: now,
    },
    {
      id: "user-guest-demo",
      email: "guest@wholdings-demo.local",
      passwordHash: hashSeedPassword("Guest@12345"),
      role: "customer",
      fullName: "Amina Tariq",
      phone: "+92 300 0000002",
      address: "Islamabad, Pakistan",
      emailVerified: true,
      createdAt: now,
    },
  ];

  return {
    users,
    properties,
    bookings: [],
    reviews: [],
    wishlists: {
      "user-guest-demo": ["prop-nathia-retreat"],
    },
    experiences,
    contactMessages: [],
    newsletterSubscribers: [],
    settings,
  };
}

function hydrateLiveGatewayFlags(parsed: StoreData): StoreData {
  // Always reflect live environment gateway configuration truthfully
  parsed.settings.paymentMethods.jazzCashConfigured = Boolean(
    process.env.JAZZCASH_MERCHANT_ID && process.env.JAZZCASH_INTEGRITY_SALT
  );
  parsed.settings.paymentMethods.easypaisaConfigured = Boolean(
    process.env.EASYPAISA_STORE_ID && process.env.EASYPAISA_HASH_KEY
  );
  parsed.settings.paymentMethods.cardGatewayConfigured = Boolean(
    process.env.STRIPE_SECRET_KEY
  );
  return parsed;
}

export function readStore(): StoreData {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf8");
      const parsed = hydrateLiveGatewayFlags(JSON.parse(raw) as StoreData);
      globalForStore.__wholdingsStore = parsed;
      return parsed;
    }
  } catch {
    // Fall back to in-memory store if disk read fails in serverless environments
  }

  if (globalForStore.__wholdingsStore) {
    return hydrateLiveGatewayFlags(globalForStore.__wholdingsStore);
  }

  const initial = hydrateLiveGatewayFlags(createInitialStore());
  globalForStore.__wholdingsStore = initial;

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
  } catch {
    // Serverless read-only filesystem fallback: keep in-memory store without crashing
  }

  return initial;
}

export function writeStore(data: StoreData): void {
  globalForStore.__wholdingsStore = data;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tempPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tempPath, STORE_PATH);
  } catch {
    // Keep updated state in memory if disk write is restricted
  }
}

// ---------- User Helpers ----------
export function getUserById(id: string): User | undefined {
  return readStore().users.find((u) => u.id === id);
}

export function getUserByEmail(email: string): User | undefined {
  const normalized = email.trim().toLowerCase();
  return readStore().users.find((u) => u.email.toLowerCase() === normalized);
}

// ---------- Property Helpers ----------
export function getPropertyBySlug(slug: string): Property | undefined {
  return readStore().properties.find((p) => p.slug === slug);
}

export function getPropertyById(id: string): Property | undefined {
  return readStore().properties.find((p) => p.id === id);
}

export function getApprovedReviewsForProperty(propertyId: string, store: StoreData): Review[] {
  return store.reviews.filter(
    (r) => r.propertyId === propertyId && r.status === "Approved"
  );
}

export function getPropertyRatingSummary(propertyId: string, store: StoreData): {
  averageRating: number | null;
  reviewCount: number;
} {
  const approved = getApprovedReviewsForProperty(propertyId, store);
  if (approved.length === 0) {
    return { averageRating: null, reviewCount: 0 };
  }
  const sum = approved.reduce((acc, r) => acc + r.rating, 0);
  return {
    averageRating: Math.round((sum / approved.length) * 10) / 10,
    reviewCount: approved.length,
  };
}

// ---------- Server-Side Availability Engine ----------
export function checkPropertyAvailability(
  propertyId: string,
  checkIn: string,
  checkOut: string,
  requestedRooms: number,
  store: StoreData = readStore()
): {
  available: boolean;
  remainingRooms: number;
  reason?: string;
} {
  const property = store.properties.find((p) => p.id === propertyId);
  if (!property || !property.isPublished) {
    return { available: false, remainingRooms: 0, reason: "Property not available." };
  }
  if (property.availabilityStatus === "Unavailable") {
    return {
      available: false,
      remainingRooms: 0,
      reason: "This property is currently marked unavailable by the estate manager.",
    };
  }
  if (!checkIn || !checkOut || checkOut <= checkIn) {
    return {
      available: false,
      remainingRooms: property.totalRooms,
      reason: "Check-out date must be after check-in date.",
    };
  }

  const overlappingBookings = store.bookings.filter(
    (b) =>
      b.propertyId === propertyId &&
      b.bookingStatus !== "Cancelled" &&
      datesOverlap(checkIn, checkOut, b.checkIn, b.checkOut)
  );

  const bookedRooms = overlappingBookings.reduce((sum, b) => sum + b.roomsCount, 0);
  const remainingRooms = Math.max(0, property.totalRooms - bookedRooms);

  if (requestedRooms > remainingRooms) {
    return {
      available: false,
      remainingRooms,
      reason:
        remainingRooms === 0
          ? "No rooms available for the selected dates."
          : `Only ${remainingRooms} room(s) available for the selected dates.`,
    };
  }

  return { available: true, remainingRooms };
}

export function generateBookingReference(): string {
  const year = new Date().getFullYear();
  const random = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `WHG-${year}-${random}`;
}

export function getPublicSettings(): WebsiteSettings {
  return readStore().settings;
}

export function createBookingRecord(booking: Booking): Booking {
  const store = readStore();
  store.bookings.unshift(booking);
  writeStore(store);
  return booking;
}

export function addContactMessage(msg: ContactMessage): ContactMessage {
  const store = readStore();
  store.contactMessages.unshift(msg);
  writeStore(store);
  return msg;
}
