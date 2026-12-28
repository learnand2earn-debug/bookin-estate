import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import {
  checkPropertyAvailability,
  getPropertyRatingSummary,
  readStore,
  writeStore,
} from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import type { DestinationName, Property, PropertyCategory } from "@/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const destination = searchParams.get("destination") || "";
  const category = searchParams.get("category") || "";
  const minPrice = Number(searchParams.get("minPrice") || 0);
  const maxPrice = Number(searchParams.get("maxPrice") || 0);
  const guests = Number(searchParams.get("guests") || 0);
  const rooms = Number(searchParams.get("rooms") || 1);
  const checkIn = searchParams.get("checkIn") || "";
  const checkOut = searchParams.get("checkOut") || "";
  const amenitiesParam = searchParams.get("amenities") || "";
  const minRating = Number(searchParams.get("minRating") || 0);
  const sort = searchParams.get("sort") || "featured";
  const includeUnpublished = searchParams.get("all") === "true";

  const store = readStore();
  let canSeeUnpublished = false;
  if (includeUnpublished) {
    const admin = await requireAdmin();
    canSeeUnpublished = Boolean(admin);
  }

  let items = store.properties.filter((p) =>
    canSeeUnpublished ? true : p.isPublished
  );

  if (destination && destination !== "All") {
    items = items.filter(
      (p) => p.destination.toLowerCase() === destination.toLowerCase()
    );
  }

  if (category && category !== "All") {
    items = items.filter(
      (p) => p.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (minPrice > 0) {
    items = items.filter((p) => p.pricePerNight >= minPrice);
  }

  if (maxPrice > 0) {
    items = items.filter((p) => p.pricePerNight <= maxPrice);
  }

  if (guests > 0) {
    items = items.filter((p) => p.maxGuests >= guests);
  }

  if (amenitiesParam) {
    const requiredAmenities = amenitiesParam
      .split(",")
      .map((a) => a.trim().toLowerCase())
      .filter(Boolean);
    if (requiredAmenities.length > 0) {
      items = items.filter((p) =>
        requiredAmenities.every((req) =>
          p.amenities.some((am) => am.toLowerCase() === req)
        )
      );
    }
  }

  let enriched = items.map((p) => {
    const rating = getPropertyRatingSummary(p.id, store);
    const availability =
      checkIn && checkOut && checkOut > checkIn
        ? checkPropertyAvailability(p.id, checkIn, checkOut, rooms, store)
        : null;

    return {
      ...p,
      averageRating: rating.averageRating,
      reviewCount: rating.reviewCount,
      dateAvailability: availability,
    };
  });

  if (checkIn && checkOut && checkOut > checkIn) {
    enriched = enriched.filter((p) => p.dateAvailability?.available !== false);
  }

  if (minRating > 0) {
    enriched = enriched.filter(
      (p) => p.averageRating !== null && p.averageRating >= minRating
    );
  }

  switch (sort) {
    case "price-asc":
      enriched.sort((a, b) => a.pricePerNight - b.pricePerNight);
      break;
    case "price-desc":
      enriched.sort((a, b) => b.pricePerNight - a.pricePerNight);
      break;
    case "guests-desc":
      enriched.sort((a, b) => b.maxGuests - a.maxGuests);
      break;
    default:
      enriched.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }

  return NextResponse.json({
    properties: enriched,
    total: enriched.length,
    currency: store.settings.currency,
  });
}

const createPropertySchema = z.object({
  name: z.string().trim().min(3).max(120),
  destination: z.string().trim().min(2),
  category: z.string().trim().min(2),
  shortDescription: z.string().trim().min(10).max(280),
  description: z.string().trim().min(20),
  pricePerNight: z.number().min(0),
  cleaningFee: z.number().min(0).default(0),
  taxPercent: z.number().min(0).max(50).default(16),
  maxGuests: z.number().int().min(1).max(50),
  bedrooms: z.number().int().min(0).max(30),
  bathrooms: z.number().int().min(0).max(30),
  totalRooms: z.number().int().min(1).max(100).default(1),
  amenities: z.array(z.string()).default([]),
  images: z
    .array(z.object({ url: z.string().min(1), alt: z.string().default("") }))
    .min(1),
  checkInTime: z.string().default("14:00"),
  checkOutTime: z.string().default("12:00"),
  houseRules: z.array(z.string()).default([]),
  cancellationPolicy: z.string().default("Free cancellation up to 72 hours prior to check-in."),
  cnicRequired: z.boolean().default(false),
  address: z.string().default("Galiyat, Khyber Pakhtunkhwa, Pakistan"),
  availabilityStatus: z.enum(["Available", "Limited", "Unavailable"]).default("Available"),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createPropertySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid property data." },
        { status: 400 }
      );
    }

    const store = readStore();
    const baseSlug = slugify(parsed.data.name);
    const exists = store.properties.some((p) => p.slug === baseSlug);
    const slug = exists ? `${baseSlug}-${crypto.randomBytes(2).toString("hex")}` : baseSlug;

    const newProperty: Property = {
      id: `prop-${crypto.randomUUID()}`,
      slug,
      name: parsed.data.name,
      destination: parsed.data.destination as DestinationName,
      category: parsed.data.category as PropertyCategory,
      shortDescription: parsed.data.shortDescription,
      description: parsed.data.description,
      pricePerNight: parsed.data.pricePerNight,
      cleaningFee: parsed.data.cleaningFee,
      taxPercent: parsed.data.taxPercent,
      maxGuests: parsed.data.maxGuests,
      bedrooms: parsed.data.bedrooms,
      bathrooms: parsed.data.bathrooms,
      totalRooms: parsed.data.totalRooms,
      amenities: parsed.data.amenities,
      images: parsed.data.images.map((img, i) => ({
        id: `img-${crypto.randomUUID()}`,
        url: img.url,
        alt: img.alt || parsed.data.name,
        isPrimary: i === 0,
      })),
      checkInTime: parsed.data.checkInTime,
      checkOutTime: parsed.data.checkOutTime,
      houseRules: parsed.data.houseRules,
      cancellationPolicy: parsed.data.cancellationPolicy,
      cnicRequired: parsed.data.cnicRequired,
      address: parsed.data.address,
      latitude: 34.05,
      longitude: 73.39,
      availabilityStatus: parsed.data.availabilityStatus,
      isFeatured: parsed.data.isFeatured,
      isPublished: parsed.data.isPublished,
      isDemoListing: false,
      createdAt: new Date().toISOString(),
    };

    store.properties.unshift(newProperty);
    writeStore(store);

    return NextResponse.json({ property: newProperty }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create property." },
      { status: 500 }
    );
  }
}
