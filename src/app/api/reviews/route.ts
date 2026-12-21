import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { readStore, writeStore } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const propertyId = searchParams.get("propertyId");
  const all = searchParams.get("all") === "true";

  const store = readStore();
  if (all) {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
    }
    return NextResponse.json({ reviews: store.reviews });
  }

  let reviews = store.reviews.filter((r) => r.status === "Approved");
  if (propertyId) {
    reviews = reviews.filter((r) => r.propertyId === propertyId);
  }
  return NextResponse.json({ reviews });
}

const createReviewSchema = z.object({
  propertyId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10, "Please write at least 10 characters.").max(1000),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to submit a guest review." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review." },
        { status: 400 }
      );
    }

    const store = readStore();
    const property = store.properties.find(
      (p) => p.id === parsed.data.propertyId || p.slug === parsed.data.propertyId
    );
    if (!property) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }

    const hasBooking = store.bookings.some(
      (b) =>
        b.propertyId === property.id &&
        (b.userId === user.id || b.guestEmail.toLowerCase() === user.email.toLowerCase()) &&
        b.bookingStatus !== "Cancelled"
    );

    const review = {
      id: `rev-${crypto.randomUUID()}`,
      propertyId: property.id,
      propertyName: property.name,
      userId: user.id,
      authorName: user.fullName,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      isVerifiedStay: hasBooking,
      status: "Pending" as const,
      createdAt: new Date().toISOString(),
    };

    store.reviews.unshift(review);
    writeStore(store);

    return NextResponse.json(
      {
        review,
        message: "Thank you! Your review has been submitted for moderation.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to submit review." },
      { status: 500 }
    );
  }
}
