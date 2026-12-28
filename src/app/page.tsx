import React from "react";
import { getPropertyRatingSummary, readStore } from "@/lib/db";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const store = readStore();
  const featured = store.properties
    .filter((p) => p.isPublished && p.isFeatured)
    .slice(0, 3)
    .map((p) => ({
      ...p,
      ...getPropertyRatingSummary(p.id, store),
    }));

  return (
    <HomeClient
      featuredProperties={featured}
      heroSlides={store.settings.heroSlides}
      currency={store.settings.currency}
    />
  );
}
