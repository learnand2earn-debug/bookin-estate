import { NextResponse } from "next/server";
import { checkPropertyAvailability, readStore } from "@/lib/db";
import { calculateNights } from "@/lib/utils";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const { searchParams } = new URL(request.url);
  const checkIn = searchParams.get("checkIn") || "";
  const checkOut = searchParams.get("checkOut") || "";
  const rooms = Math.max(1, Number(searchParams.get("rooms") || 1));

  const store = readStore();
  const property = store.properties.find((p) => p.slug === slug || p.id === slug);
  if (!property) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }

  const nights = calculateNights(checkIn, checkOut);
  const availability = checkPropertyAvailability(property.id, checkIn, checkOut, rooms, store);

  const subtotal = nights * property.pricePerNight * rooms;
  const cleaningFee = property.cleaningFee;
  const taxPercent = property.taxPercent ?? store.settings.defaultTaxPercent;
  const taxAmount = Math.round(((subtotal + cleaningFee) * taxPercent) / 100);
  const totalAmount = subtotal + cleaningFee + taxAmount;

  return NextResponse.json({
    available: availability.available,
    remainingRooms: availability.remainingRooms,
    reason: availability.reason,
    pricing: {
      nights,
      rooms,
      nightlyRate: property.pricePerNight,
      subtotal,
      cleaningFee,
      taxPercent,
      taxAmount,
      totalAmount,
      currency: store.settings.currency,
    },
  });
}
