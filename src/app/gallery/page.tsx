"use client";

import { EstateImage } from "@/components/EstateImage";
import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const GALLERY_ITEMS = [
  {
    id: "g1",
    title: "Nathia Gali Mountain Retreat",
    category: "Resorts",
    location: "Nathia Gali",
    url: "/images/hero-nathia-gali.jpg",
    aspect: "h-80",
  },
  {
    id: "g2",
    title: "Alpine Cedar Living Suite",
    category: "Interiors",
    location: "Nathia Gali",
    url: "/images/villa-interior.jpg",
    aspect: "h-64",
  },
  {
    id: "g3",
    title: "Ayubia Ridge Sunset Villas",
    category: "Villas",
    location: "Ayubia",
    url: "/images/hero-ayubia.jpg",
    aspect: "h-72",
  },
  {
    id: "g4",
    title: "Starlit Bonfire & Fine Dining",
    category: "Dining",
    location: "Galiyat Terraces",
    url: "/images/experience-bonfire.jpg",
    aspect: "h-80",
  },
  {
    id: "g5",
    title: "Changla Gali Twilight Chalets",
    category: "Hotels",
    location: "Changla Gali",
    url: "/images/hero-changla-gali.jpg",
    aspect: "h-72",
  },
  {
    id: "g6",
    title: "Dunga Gali Pine Cottage Garden",
    category: "Mountain Views",
    location: "Dunga Gali",
    url: "/images/dunga-gali-cottage.jpg",
    aspect: "h-64",
  },
  {
    id: "g7",
    title: "Evening Hearth & Pine Trails",
    category: "Experiences",
    location: "Changla Gali",
    url: "/images/experience-bonfire.jpg",
    aspect: "h-72",
  },
  {
    id: "g8",
    title: "Morning Mist Over Himalayan Pines",
    category: "Mountain Views",
    location: "Nathia Gali",
    url: "/images/hero-nathia-gali.jpg",
    aspect: "h-64",
  },
];

const CATEGORIES = [
  "All",
  "Hotels",
  "Resorts",
  "Villas",
  "Mountain Views",
  "Interiors",
  "Dining",
  "Experiences",
];

export default function GalleryPage() {
  const [category, setCategory] = useState("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filtered =
    category === "All"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === category);

  return (
    <div className="min-h-screen bg-cream pb-24">
      <section className="bg-forest py-16 text-white">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">
            Visual Portfolio
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
            Galiyat Estates Gallery
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-cream/75 sm:text-base">
            Explore architectural photography, warm mountain interiors, dining
            terraces, and panoramic vistas across Galiyat.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 pt-10 sm:px-8">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                category === cat
                  ? "bg-gold-gradient text-black shadow-gold-glow"
                  : "border border-gold/25 bg-obsidian-800 text-ivory hover:border-gold hover:text-gold-light"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Masonry Columns */}
        <div className="mt-10 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group relative block w-full break-inside-avoid overflow-hidden rounded-3xl border border-forest/10 bg-forest text-left shadow-sm transition-all duration-300 hover:border-gold/60 hover:shadow-luxury"
            >
              <EstateImage
                sizes="(min-width: 1280px) 384px, (min-width: 768px) 45vw, 94vw"
                src={item.url}
                alt={item.title}
                className={`${item.aspect} w-full object-cover transition-transform duration-700 group-hover:scale-105`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-transparent to-transparent opacity-90" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light">
                  {item.category} · {item.location}
                </span>
                <h2 className="mt-1 font-serif text-lg font-semibold">
                  {item.title}
                </h2>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && filtered[lightboxIdx] && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="absolute right-6 top-6 rounded-full border border-gold/40 bg-forest/80 p-2.5 text-gold-light hover:bg-gold hover:text-forest"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() =>
                setLightboxIdx((prev) =>
                  prev === null
                    ? 0
                    : (prev - 1 + filtered.length) % filtered.length
                )
              }
              aria-label="Previous image"
              className="absolute left-4 rounded-full border border-gold/40 bg-forest/80 p-3 text-gold-light hover:bg-gold hover:text-forest sm:left-8"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <motion.div
              key={filtered[lightboxIdx].id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-4xl overflow-hidden rounded-3xl border border-gold/30 bg-forest"
            >
              <EstateImage
                priority
                sizes="(min-width: 1024px) calc(100vw - 230px), 100vw"
                src={filtered[lightboxIdx].url}
                alt={filtered[lightboxIdx].title}
                className="max-h-[75vh] w-full object-contain"
              />
              <div className="flex items-center justify-between px-6 py-4 text-cream">
                <div>
                  <h3 className="font-serif text-xl text-white">
                    {filtered[lightboxIdx].title}
                  </h3>
                  <p className="text-xs text-gold-light">
                    {filtered[lightboxIdx].category} ·{" "}
                    {filtered[lightboxIdx].location}
                  </p>
                </div>
                <span className="text-xs text-cream/60">
                  {lightboxIdx + 1} / {filtered.length}
                </span>
              </div>
            </motion.div>

            <button
              type="button"
              onClick={() =>
                setLightboxIdx((prev) =>
                  prev === null ? 0 : (prev + 1) % filtered.length
                )
              }
              aria-label="Next image"
              className="absolute right-4 rounded-full border border-gold/40 bg-forest/80 p-3 text-gold-light hover:bg-gold hover:text-forest sm:right-8"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
