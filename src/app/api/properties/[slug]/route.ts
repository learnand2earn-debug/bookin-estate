import { NextResponse } from "next/server";
import {
  getApprovedReviewsForProperty,
  getPropertyRatingSummary,
  readStore,
  writeStore,
} from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const store = readStore();
  const property = store.properties.find((p) => p.slug === slug || p.id === slug);

  if (!property) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }

  if (!property.isPublished) {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }
  }

  const rating = getPropertyRatingSummary(property.id, store);
  const reviews = getApprovedReviewsForProperty(property.id, store);
  const similar = store.properties
    .filter((p) => p.isPublished && p.id !== property.id)
    .slice(0, 3)
    .map((p) => ({
      ...p,
      ...getPropertyRatingSummary(p.id, store),
    }));

  return NextResponse.json({
    property: {
      ...property,
      averageRating: rating.averageRating,
      reviewCount: rating.reviewCount,
    },
    reviews,
    similar,
    currency: store.settings.currency,
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
  }

  const { slug } = await context.params;
  const store = readStore();
  const idx = store.properties.findIndex((p) => p.slug === slug || p.id === slug);
  if (idx === -1) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }

  try {
    const updates = await request.json();
    store.properties[idx] = {
      ...store.properties[idx],
      ...updates,
      id: store.properties[idx].id,
    };
    writeStore(store);
    return NextResponse.json({ property: store.properties[idx] });
  } catch {
    return NextResponse.json(
      { error: "Unable to update property." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
  }

  const { slug } = await context.params;
  const store = readStore();
  const idx = store.properties.findIndex((p) => p.slug === slug || p.id === slug);
  if (idx === -1) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }

  store.properties.splice(idx, 1);
  writeStore(store);
  return NextResponse.json({ success: true });
}
