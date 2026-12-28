"use client";

import { EstateImage } from "@/components/EstateImage";
import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import type { Property } from "@/types";
import { TiltPropertyCard } from "@/components/TiltPropertyCard";
import { getTodayISO } from "@/lib/utils";

const DESTINATIONS = [
  "All",
  "Nathia Gali",
  "Ayubia",
  "Changla Gali",
  "Dunga Gali",
  "Khaira Gali",
  "Other Galiyat Locations",
];

const CATEGORIES = [
  "All",
  "Luxury Hotels",
  "Mountain Resorts",
  "Private Villas",
  "Family Cottages",
  "Luxury Chalets",
  "Holiday Homes",
];

const AMENITY_OPTIONS = [
  "Free WiFi",
  "Mountain View",
  "Heating",
  "Hot Water",
  "Free Parking",
  "Restaurant",
  "Room Service",
  "Family Rooms",
  "Balcony",
  "Fireplace",
  "Garden",
  "Security",
];

type EnrichedProperty = Property & {
  averageRating: number | null;
  reviewCount: number;
};

function PropertiesCatalog() {
  const searchParams = useSearchParams();

  const [destination, setDestination] = useState(
    searchParams.get("destination") || "All"
  );
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [checkIn, setCheckIn] = useState(searchParams.get("checkIn") || "");
  const [checkOut, setCheckOut] = useState(searchParams.get("checkOut") || "");
  const [guests, setGuests] = useState(Number(searchParams.get("guests") || 0));
  const [rooms, setRooms] = useState(Number(searchParams.get("rooms") || 1));
  const [maxPrice, setMaxPrice] = useState(150000);
  const [minRating, setMinRating] = useState(0);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sort, setSort] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);

  const [properties, setProperties] = useState<EnrichedProperty[]>([]);
  const [currency, setCurrency] = useState("PKR");
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(6);

  const activeRequest = useRef<AbortController | null>(null);
  const pendingSearch = useRef<number | undefined>(undefined);
  const fetchProperties = useCallback(async () => {
    window.clearTimeout(pendingSearch.current);
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (destination && destination !== "All") params.set("destination", destination);
      if (category && category !== "All") params.set("category", category);
      if (checkIn) params.set("checkIn", checkIn);
      if (checkOut) params.set("checkOut", checkOut);
      if (guests > 0) params.set("guests", String(guests));
      if (rooms > 0) params.set("rooms", String(rooms));
      if (maxPrice < 150000) params.set("maxPrice", String(maxPrice));
      if (minRating > 0) params.set("minRating", String(minRating));
      if (selectedAmenities.length > 0) {
        params.set("amenities", selectedAmenities.join(","));
      }
      params.set("sort", sort);

      const res = await fetch(`/api/properties?${params.toString()}`, {
        cache: "no-store",
        signal: controller.signal,
      });
      const data = await res.json();
      if (controller.signal.aborted) return;
      setProperties(data.properties || []);
      setCurrency(data.currency || "PKR");
    } catch {
      if (!controller.signal.aborted) setProperties([]);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [
    destination,
    category,
    checkIn,
    checkOut,
    guests,
    rooms,
    maxPrice,
    minRating,
    selectedAmenities,
    sort,
  ]);

  useEffect(() => {
    // Start the first search immediately and coalesce rapid slider/filter changes.
    if (!activeRequest.current) void fetchProperties();
    else pendingSearch.current = window.setTimeout(fetchProperties, 160);
    return () => {
      window.clearTimeout(pendingSearch.current);
      activeRequest.current?.abort();
    };
  }, [fetchProperties]);

  const toggleAmenity = (am: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(am) ? prev.filter((item) => item !== am) : [...prev, am]
    );
  };

  const resetFilters = () => {
    setDestination("All");
    setCategory("All");
    setCheckIn("");
    setCheckOut("");
    setGuests(0);
    setRooms(1);
    setMaxPrice(150000);
    setMinRating(0);
    setSelectedAmenities([]);
    setSort("featured");
  };

  const bookingQuery = new URLSearchParams();
  if (checkIn) bookingQuery.set("checkIn", checkIn);
  if (checkOut) bookingQuery.set("checkOut", checkOut);
  if (guests > 0) bookingQuery.set("guests", String(guests));
  if (rooms > 0) bookingQuery.set("rooms", String(rooms));
  const queryString = bookingQuery.toString();

  return (
    <div className="min-h-screen bg-cream">
      {/* Header Banner */}
      <section className="relative overflow-hidden bg-forest py-16 text-white">
        <EstateImage
          priority
          sizes="(min-width: 1024px) calc(100vw - 230px), 100vw"
          src="/images/hero-ayubia.jpg"
          alt="Explore Galiyat Estates"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest/90 to-forest/75" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">
            W Holdings Collection
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-white sm:text-5xl">
            Explore Our Properties
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-cream/80 sm:text-base">
            Filter luxury hotels, private mountain villas, alpine chalets, and
            family cottages across Nathia Gali, Ayubia, Changla Gali, and Dunga
            Gali.
          </p>

          {/* Compact Search Bar */}
          <div className="glass-panel mt-8 grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-6">
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                Destination
              </label>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="input-dark py-2 text-xs"
              >
                {DESTINATIONS.map((d) => (
                  <option key={d} value={d} className="bg-forest text-cream">
                    {d === "All" ? "All Destinations" : d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                Check-in
              </label>
              <input
                type="date"
                min={getTodayISO(0)}
                value={checkIn}
                onChange={(e) => {
                  setCheckIn(e.target.value);
                  if (checkOut && e.target.value >= checkOut) {
                    const next = new Date(e.target.value);
                    next.setDate(next.getDate() + 1);
                    setCheckOut(next.toISOString().split("T")[0]);
                  }
                }}
                className="input-dark py-2 text-xs [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                Check-out
              </label>
              <input
                type="date"
                min={checkIn || getTodayISO(1)}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="input-dark py-2 text-xs [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                Guests
              </label>
              <select
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="input-dark py-2 text-xs"
              >
                <option value={0} className="bg-forest text-cream">
                  Any Guests
                </option>
                {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                  <option key={n} value={n} className="bg-forest text-cream">
                    {n}+ Guests
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                Rooms
              </label>
              <select
                value={rooms}
                onChange={(e) => setRooms(Number(e.target.value))}
                className="input-dark py-2 text-xs"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n} className="bg-forest text-cream">
                    {n} {n === 1 ? "Room" : "Rooms"}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={fetchProperties}
                className="btn-gold w-full py-2.5 text-xs"
              >
                <Search className="h-3.5 w-3.5" />
                Update Search
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/15 pb-6">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-obsidian-800 px-4 py-2 text-xs font-semibold text-gold-light transition-all hover:border-gold hover:bg-gold hover:text-black"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {showFilters ? "Hide Filters" : "Advanced Filters"}
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-ivory-muted hover:text-gold-light"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <span className="text-xs text-ivory-muted">
              Showing <strong className="text-gold-light">{properties.length}</strong>{" "}
              {properties.length === 1 ? "property" : "properties"}
              {checkIn && checkOut ? ` available for ${checkIn} → ${checkOut}` : ""}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-ivory-muted">Sort:</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="input-dark w-auto py-2 text-xs"
            >
              <option value="featured" className="bg-black">Featured First</option>
              <option value="price-asc" className="bg-black">Price: Low to High</option>
              <option value="price-desc" className="bg-black">Price: High to Low</option>
              <option value="guests-desc" className="bg-black">Guest Capacity</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-5 flex flex-wrap gap-2">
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

        {/* Collapsible Advanced Filters */}
        {showFilters && (
          <div className="luxury-card mt-6 rounded-3xl p-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {/* Price Range */}
              <div>
                <label className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ivory">
                  <span>Max Price / Night</span>
                  <span className="text-gold-light">
                    {currency} {maxPrice.toLocaleString()}
                  </span>
                </label>
                <input
                  type="range"
                  min={25000}
                  max={150000}
                  step={5000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="mt-3 w-full accent-gold"
                />
                <div className="mt-1 flex justify-between text-[11px] text-ivory-muted">
                  <span>25,000</span>
                  <span>150,000+</span>
                </div>
              </div>

              {/* Minimum Verified Rating */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ivory">
                  Verified Review Rating
                </label>
                <select
                  value={minRating}
                  onChange={(e) => setMinRating(Number(e.target.value))}
                  className="input-dark mt-2 text-xs"
                >
                  <option value={0} className="bg-black">All Listings</option>
                  <option value={4} className="bg-black">4.0+ Stars</option>
                  <option value={4.5} className="bg-black">4.5+ Stars</option>
                </select>
              </div>

              {/* Amenities */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ivory">
                  <Filter className="h-3.5 w-3.5 text-gold" />
                  Amenities
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {AMENITY_OPTIONS.map((am) => {
                    const active = selectedAmenities.includes(am);
                    return (
                      <button
                        key={am}
                        type="button"
                        onClick={() => toggleAmenity(am)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-all ${
                          active
                            ? "bg-gold text-black"
                            : "border border-gold/20 bg-black/60 text-ivory-muted hover:border-gold hover:text-gold-light"
                        }`}
                      >
                        {am}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results Grid */}
        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[460px] animate-pulse rounded-3xl bg-obsidian-800/70"
              />
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="luxury-card mt-12 rounded-3xl p-12 text-center">
            <Calendar className="mx-auto h-10 w-10 text-gold" />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-white">
              No Matching Estates Found
            </h2>
            <p className="mt-2 text-sm text-ivory-muted">
              Try adjusting your destination, dates, price range, or amenity
              filters to discover available stays in Galiyat.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-gold mt-6"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
              {properties.slice(0, visibleCount).map((property) => (
                <TiltPropertyCard
                  key={property.id}
                  property={property}
                  currency={currency}
                  queryString={queryString}
                />
              ))}
            </div>

            {visibleCount < properties.length && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 6)}
                  className="btn-forest"
                >
                  Load More Properties
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream p-12 text-center text-forest">
          Loading Galiyat properties...
        </div>
      }
    >
      <PropertiesCatalog />
    </Suspense>
  );
}
