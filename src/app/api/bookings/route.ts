import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import {
  checkPropertyAvailability,
  createBookingRecord,
  generateBookingReference,
  isDemoMode,
  readStore,
} from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { calculateNights } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { Booking, BookingStatus, PaymentStatus } from "@/types";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");
  const store = readStore();

  if (scope === "all" && user.role === "admin") {
    return NextResponse.json({ bookings: store.bookings });
  }

  const myBookings = store.bookings.filter(
    (b) =>
      b.userId === user.id ||
      b.guestEmail.toLowerCase() === user.email.toLowerCase()
  );

  return NextResponse.json({ bookings: myBookings });
}

const createBookingSchema = z.object({
  propertyId: z.string().min(1),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid check-in date required"),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid check-out date required"),
  guests: z.number().int().min(1).max(50),
  roomsCount: z.number().int().min(1).max(20),
  guestName: z.string().trim().min(2, "Full name is required").max(120),
  guestEmail: z.string().trim().email("Valid email is required"),
  guestPhone: z.string().trim().min(7, "Phone number is required").max(30),
  guestCnic: z.string().trim().max(30).optional(),
  specialRequests: z.string().trim().max(600).optional(),
  paymentMethod: z.enum([
    "pay_at_property",
    "bank_transfer",
    "jazzcash",
    "easypaisa",
    "card",
  ]),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`booking:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many reservation requests. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking details." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const store = readStore();
    const property = store.properties.find(
      (p) => p.id === data.propertyId || p.slug === data.propertyId
    );
    if (!property || !property.isPublished) {
      return NextResponse.json({ error: "Selected property is unavailable." }, { status: 404 });
    }

    if (property.cnicRequired && !data.guestCnic) {
      return NextResponse.json(
        { error: "CNIC is required by this property's verified guest policy." },
        { status: 400 }
      );
    }

    if (data.guests > property.maxGuests * data.roomsCount) {
      return NextResponse.json(
        {
          error: `Maximum capacity for ${data.roomsCount} room(s) is ${
            property.maxGuests * data.roomsCount
          } guests.`,
        },
        { status: 400 }
      );
    }

    const nights = calculateNights(data.checkIn, data.checkOut);
    if (nights <= 0) {
      return NextResponse.json(
        { error: "Check-out date must be after check-in date." },
        { status: 400 }
      );
    }

    // Validate gateway readiness: never simulate a completed live payment
    const pm = store.settings.paymentMethods;
    if (data.paymentMethod === "pay_at_property" && !pm.payAtPropertyEnabled) {
      return NextResponse.json(
        { error: "Pay at Property is currently disabled." },
        { status: 400 }
      );
    }
    if (data.paymentMethod === "bank_transfer" && !pm.bankTransferEnabled) {
      return NextResponse.json(
        { error: "Bank Transfer is currently disabled." },
        { status: 400 }
      );
    }
    if (data.paymentMethod === "jazzcash" && !pm.jazzCashConfigured) {
      return NextResponse.json(
        {
          error:
            "JazzCash merchant credentials are not configured on the server. Choose Pay at Property or Bank Transfer, or configure JazzCash environment variables.",
        },
        { status: 400 }
      );
    }
    if (data.paymentMethod === "easypaisa" && !pm.easypaisaConfigured) {
      return NextResponse.json(
        {
          error:
            "Easypaisa merchant credentials are not configured on the server. Choose Pay at Property or Bank Transfer, or configure Easypaisa environment variables.",
        },
        { status: 400 }
      );
    }
    if (data.paymentMethod === "card" && !pm.cardGatewayConfigured) {
      return NextResponse.json(
        {
          error:
            "Online card payment gateway is not configured on the server. Please configure STRIPE_SECRET_KEY or select another payment option.",
        },
        { status: 400 }
      );
    }

    // Final server-side availability check to prevent double bookings
    const availability = checkPropertyAvailability(
      property.id,
      data.checkIn,
      data.checkOut,
      data.roomsCount
    );
    if (!availability.available) {
      return NextResponse.json(
        { error: availability.reason || "Selected dates are no longer available." },
        { status: 409 }
      );
    }

    const subtotal = nights * property.pricePerNight * data.roomsCount;
    const cleaningFee = property.cleaningFee;
    const taxPercent = property.taxPercent ?? store.settings.defaultTaxPercent;
    const taxAmount = Math.round(((subtotal + cleaningFee) * taxPercent) / 100);
    const totalAmount = subtotal + cleaningFee + taxAmount;

    const currentUser = await getCurrentUser();
    const demo = isDemoMode() || property.isDemoListing;

    // Never mark an unverified payment as Paid
    const paymentStatus: PaymentStatus =
      data.paymentMethod === "bank_transfer" ? "Pending" : "Unpaid";
    const bookingStatus: BookingStatus = "Pending";

    const booking: Booking = {
      id: `bk-${crypto.randomUUID()}`,
      bookingReference: generateBookingReference(),
      propertyId: property.id,
      propertyName: property.name,
      propertySlug: property.slug,
      propertyImage: property.images[0]?.url || "/images/hero-nathia-gali.jpg",
      destination: property.destination,
      userId: currentUser?.id,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      nights,
      guests: data.guests,
      roomsCount: data.roomsCount,
      nightlyRate: property.pricePerNight,
      subtotal,
      cleaningFee,
      taxAmount,
      totalAmount,
      currency: store.settings.currency,
      bookingStatus,
      paymentStatus,
      paymentMethod: data.paymentMethod,
      guestName: data.guestName,
      guestEmail: data.guestEmail,
      guestPhone: data.guestPhone,
      guestCnic: data.guestCnic,
      specialRequests: data.specialRequests,
      isDemoBooking: demo,
      createdAt: new Date().toISOString(),
    };

    createBookingRecord(booking);

    return NextResponse.json(
      {
        booking,
        demoMode: demo,
        notice: demo
          ? "Demo Mode: Reservation saved locally for preview. No live payment was charged."
          : "Reservation received and awaiting confirmation.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create reservation right now." },
      { status: 500 }
    );
  }
}
