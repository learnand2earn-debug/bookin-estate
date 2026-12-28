"use client";

import { EstateImage } from "@/components/EstateImage";
import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Calendar,
  Check,
  Clock,
  DoorOpen,
  Heart,
  MapPin,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import type { Property, Review } from "@/types";
import { cn, formatCurrency, getTodayISO } from "@/lib/utils";
import { useApp } from "@/components/AppContext";
import { TiltPropertyCard } from "@/components/TiltPropertyCard";

type DetailedProperty = Property & {
  averageRating: number | null;
  reviewCount: number;
};

interface PricingState {
  nights: number;
  rooms: number;
  nightlyRate: number;
  subtotal: number;
  cleaningFee: number;
  taxPercent: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
}

export default function PropertyDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, wishlistIds, toggleWishlist } = useApp();

  const [property, setProperty] = useState<DetailedProperty | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [similar, setSimilar] = useState<DetailedProperty[]>([]);
  const [currency, setCurrency] = useState("PKR");
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);

  // Sticky booking card state
  const [checkIn, setCheckIn] = useState(
    searchParams.get("checkIn") || getTodayISO(2)
  );
  const [checkOut, setCheckOut] = useState(
    searchParams.get("checkOut") || getTodayISO(4)
  );
  const [guests, setGuests] = useState(Number(searchParams.get("guests") || 2));
  const [rooms, setRooms] = useState(Number(searchParams.get("rooms") || 1));
  const [availLoading, setAvailLoading] = useState(false);
  const [available, setAvailable] = useState(true);
  const [availReason, setAvailReason] = useState("");
  const [pricing, setPricing] = useState<PricingState | null>(null);

  // Review form
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revStatus, setRevStatus] = useState("");
  const [revSubmitting, setRevSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetch(`/api/properties/${slug}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!mounted) return;
        if (data?.property) {
          setProperty(data.property);
          setReviews(data.reviews || []);
          setSimilar(data.similar || []);
          setCurrency(data.currency || "PKR");
        }
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!property || !checkIn || !checkOut) return;
    setAvailLoading(true);
    const qs = new URLSearchParams({
      checkIn,
      checkOut,
      rooms: String(rooms),
    });
    fetch(`/api/properties/${property.slug}/availability?${qs.toString()}`, {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((data) => {
        setAvailable(Boolean(data.available));
        setAvailReason(data.reason || "");
        setPricing(data.pricing || null);
      })
      .catch(() => {})
      .finally(() => setAvailLoading(false));
  }, [property, checkIn, checkOut, rooms]);

  const handleReserve = () => {
    if (!property || !available) return;
    const qs = new URLSearchParams({
      property: property.slug,
      checkIn,
      checkOut,
      guests: String(guests),
      rooms: String(rooms),
    });
    router.push(`/booking?${qs.toString()}`);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setRevSubmitting(true);
    setRevStatus("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: property.id,
          rating: revRating,
          comment: revComment,
        }),
      });
      const data = await res.json();
      setRevStatus(res.ok ? data.message : data.error || "Unable to submit review.");
      if (res.ok) setRevComment("");
    } catch {
      setRevStatus("Unable to submit review.");
    } finally {
      setRevSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream p-12 text-center text-forest">
        Loading estate details...
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-cream p-16 text-center">
        <h1 className="font-serif text-3xl text-forest">Property Not Found</h1>
        <Link href="/properties" className="btn-forest mt-6">
          Back to Properties
        </Link>
      </div>
    );
  }

  const isSaved = wishlistIds.includes(property.id);

  return (
    <div className="min-h-screen bg-obsidian pb-24 text-ivory">
      {/* Breadcrumb Bar */}
      <div className="border-b border-gold/15 bg-black/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-8">
          <Link
            href="/properties"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-light hover:text-gold"
          >
            <ArrowLeft className="h-4 w-4" />
            All Properties
          </Link>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => toggleWishlist(property.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                isSaved
                  ? "border-gold bg-gold text-black shadow-gold-glow"
                  : "border-gold/30 bg-obsidian-800 text-ivory hover:border-gold hover:text-gold-light"
              )}
            >
              <Heart className={cn("h-3.5 w-3.5", isSaved && "fill-current")} />
              {isSaved ? "Saved" : "Save"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="mx-auto max-w-7xl px-6 pt-8 sm:px-8">
        {/* Title & Meta */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              <span>{property.category}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {property.destination}, Galiyat
              </span>
            </div>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-white sm:text-5xl">
              {property.name}
            </h1>
          </div>

          {property.averageRating !== null && property.reviewCount > 0 && (
            <div className="flex items-center gap-2 rounded-full border border-gold/35 bg-obsidian-800 px-4 py-2 text-sm font-semibold text-gold-light">
              <Star className="h-4 w-4 fill-gold text-gold" />
              <span>{property.averageRating.toFixed(1)}</span>
              <span className="text-xs font-normal text-ivory-muted">
                ({property.reviewCount}{" "}
                {property.reviewCount === 1 ? "review" : "reviews"})
              </span>
            </div>
          )}
        </div>

        {/* Image Gallery */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="relative h-[360px] overflow-hidden rounded-3xl bg-forest sm:h-[480px] lg:col-span-9">
            <EstateImage
              priority
              sizes="(min-width: 1024px) 65vw, 100vw"
              src={property.images[activeImg]?.url || "/images/hero-nathia-gali.jpg"}
              alt={property.images[activeImg]?.alt || property.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="grid grid-cols-3 gap-3 lg:col-span-3 lg:grid-cols-1">
            {property.images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveImg(idx)}
                className={cn(
                  "relative h-24 overflow-hidden rounded-2xl border-2 transition-all lg:h-[152px]",
                  idx === activeImg
                    ? "border-gold shadow-gold-glow"
                    : "border-transparent opacity-75 hover:opacity-100"
                )}
              >
                <EstateImage
                  sizes="(min-width: 1024px) 280px, 32vw"
                  src={img.url}
                  alt={img.alt}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* 2-Column Content + Sticky Booking Card */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Content */}
          <div className="space-y-10 lg:col-span-8">
            {/* Key Specs */}
            <div className="luxury-card grid grid-cols-2 gap-4 rounded-3xl p-6 sm:grid-cols-4">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-gold" />
                <div>
                  <p className="text-[11px] text-ivory-muted">Capacity</p>
                  <p className="font-semibold text-white">
                    {property.maxGuests} Guests
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <BedDouble className="h-5 w-5 text-gold" />
                <div>
                  <p className="text-[11px] text-ivory-muted">Bedrooms</p>
                  <p className="font-semibold text-white">{property.bedrooms}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Bath className="h-5 w-5 text-gold" />
                <div>
                  <p className="text-[11px] text-ivory-muted">Bathrooms</p>
                  <p className="font-semibold text-white">{property.bathrooms}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <DoorOpen className="h-5 w-5 text-gold" />
                <div>
                  <p className="text-[11px] text-ivory-muted">Units</p>
                  <p className="font-semibold text-white">
                    {property.totalRooms} Suites
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            <section className="luxury-card rounded-3xl p-8">
              <h2 className="font-serif text-2xl font-semibold text-gold-light">
                About This Estate
              </h2>
              <p className="mt-4 text-sm leading-7 text-ivory/85 sm:text-base">
                {property.description}
              </p>
            </section>

            {/* Amenities */}
            <section className="luxury-card rounded-3xl p-8">
              <h2 className="font-serif text-2xl font-semibold text-gold-light">
                Property Facilities &amp; Amenities
              </h2>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {property.amenities.map((am) => (
                  <div
                    key={am}
                    className="flex items-center gap-2.5 rounded-xl border border-gold/15 bg-black/60 px-3.5 py-2.5 text-sm text-ivory"
                  >
                    <Check className="h-4 w-4 shrink-0 text-gold" />
                    <span>{am}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Check-in, House Rules & Cancellation */}
            <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="luxury-card rounded-3xl p-7">
                <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-gold-light">
                  <Clock className="h-5 w-5 text-gold" />
                  Check-in &amp; House Rules
                </h3>
                <div className="mt-4 flex gap-6 text-sm">
                  <div>
                    <span className="text-xs text-ivory-muted">Check-in</span>
                    <p className="font-semibold text-white">{property.checkInTime}</p>
                  </div>
                  <div>
                    <span className="text-xs text-ivory-muted">Check-out</span>
                    <p className="font-semibold text-white">{property.checkOutTime}</p>
                  </div>
                </div>
                <ul className="mt-4 space-y-2 text-sm text-ivory-muted">
                  {property.houseRules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="luxury-card rounded-3xl p-7">
                <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-gold-light">
                  <ShieldCheck className="h-5 w-5 text-gold" />
                  Cancellation &amp; Policy
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-ivory-muted">
                  {property.cancellationPolicy}
                </p>
                {property.cnicRequired && (
                  <p className="mt-4 rounded-xl border border-gold/25 bg-black/60 px-4 py-3 text-xs font-medium text-gold-light">
                    Note: Valid CNIC / Passport verification is required for this
                    private estate.
                  </p>
                )}
              </div>
            </section>

            {/* Location Map */}
            <section className="luxury-card rounded-3xl p-8">
              <h2 className="font-serif text-2xl font-semibold text-gold-light">
                Location in Galiyat
              </h2>
              <p className="mt-2 text-sm text-ivory-muted">{property.address}</p>
              <div className="mt-4 h-72 overflow-hidden rounded-2xl border border-gold/20">
                <iframe
                  title={`Map of ${property.name}`}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(
                    `${property.destination}, Khyber Pakhtunkhwa, Pakistan`
                  )}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                  className="h-full w-full border-0"
                  loading="lazy"
                />
              </div>
            </section>

            {/* Guest Reviews */}
            <section className="luxury-card rounded-3xl p-8">
              <h2 className="font-serif text-2xl font-semibold text-gold-light">
                Guest Reviews
              </h2>
              {reviews.length === 0 ? (
                <p className="mt-3 text-sm text-ivory-muted">
                  No guest reviews have been published for this estate yet. Be
                  the first guest to share your experience.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl border border-gold/20 bg-black/50 p-5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-white">
                            {rev.authorName}
                          </p>
                          <p className="text-[11px] text-ivory-muted">
                            {new Date(rev.createdAt).toLocaleDateString()}
                            {rev.isVerifiedStay && " · Verified Stay"}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 text-gold">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-gold" />
                          ))}
                        </div>
                      </div>
                      <p className="mt-3 text-sm text-ivory/85">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Submit Review Form */}
              <div className="mt-8 border-t border-gold/15 pt-6">
                <h3 className="font-serif text-lg font-semibold text-white">
                  Leave a Review
                </h3>
                {user ? (
                  <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-ivory-muted">
                        Rating:
                      </span>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRevRating(n)}
                          aria-label={`${n} stars`}
                          className="p-1"
                        >
                          <Star
                            className={cn(
                              "h-5 w-5",
                              n <= revRating
                                ? "fill-gold text-gold"
                                : "text-ivory/25"
                            )}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      value={revComment}
                      onChange={(e) => setRevComment(e.target.value)}
                      placeholder="Share your honest thoughts on this estate..."
                      required
                      className="input-dark"
                    />
                    <button
                      type="submit"
                      disabled={revSubmitting}
                      className="btn-gold"
                    >
                      {revSubmitting ? "Submitting..." : "Submit Review"}
                    </button>
                    {revStatus && (
                      <p className="text-xs font-medium text-gold-light">
                        {revStatus}
                      </p>
                    )}
                  </form>
                ) : (
                  <p className="mt-2 text-sm text-ivory-muted">
                    Please{" "}
                    <Link href="/auth" className="font-semibold text-gold-light underline">
                      sign in
                    </Link>{" "}
                    to submit a guest review.
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Right Sticky Booking Card */}
          <aside className="lg:col-span-4">
            <div className="sticky top-8 rounded-3xl border border-gold/35 bg-forest p-6 text-cream shadow-luxury">
              <div className="flex items-baseline justify-between border-b border-gold/20 pb-4">
                <div>
                  <span className="font-serif text-3xl font-bold text-gold-light">
                    {formatCurrency(property.pricePerNight, currency)}
                  </span>
                  <span className="text-xs text-cream/70"> / night</span>
                </div>
                <span className="rounded-full bg-gold/15 px-3 py-1 text-[11px] font-semibold text-gold-light">
                  {property.availabilityStatus}
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-[11px] uppercase tracking-wider text-gold-light">
                      <Calendar className="h-3 w-3" /> Check-in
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
                    <label className="mb-1 flex items-center gap-1 text-[11px] uppercase tracking-wider text-gold-light">
                      <Calendar className="h-3 w-3" /> Check-out
                    </label>
                    <input
                      type="date"
                      min={checkIn || getTodayISO(1)}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="input-dark py-2 text-xs [color-scheme:dark]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] uppercase tracking-wider text-gold-light">
                      Guests
                    </label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="input-dark py-2 text-xs"
                    >
                      {Array.from(
                        { length: property.maxGuests * rooms },
                        (_, i) => i + 1
                      ).map((n) => (
                        <option key={n} value={n} className="bg-forest">
                          {n} {n === 1 ? "Guest" : "Guests"}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] uppercase tracking-wider text-gold-light">
                      Rooms
                    </label>
                    <select
                      value={rooms}
                      onChange={(e) => setRooms(Number(e.target.value))}
                      className="input-dark py-2 text-xs"
                    >
                      {Array.from({ length: property.totalRooms }, (_, i) => i + 1).map(
                        (n) => (
                          <option key={n} value={n} className="bg-forest">
                            {n} {n === 1 ? "Room" : "Rooms"}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                {/* Price Breakdown */}
                {pricing && pricing.nights > 0 && (
                  <div className="space-y-2.5 rounded-2xl border border-gold/15 bg-forest-950/60 p-4 text-xs">
                    <div className="flex justify-between text-cream/80">
                      <span>
                        {formatCurrency(pricing.nightlyRate, pricing.currency)} ×{" "}
                        {pricing.nights} night(s) × {pricing.rooms} room(s)
                      </span>
                      <span>{formatCurrency(pricing.subtotal, pricing.currency)}</span>
                    </div>
                    {pricing.cleaningFee > 0 && (
                      <div className="flex justify-between text-cream/80">
                        <span>Cleaning &amp; service fee</span>
                        <span>
                          {formatCurrency(pricing.cleaningFee, pricing.currency)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-cream/80">
                      <span>Taxes ({pricing.taxPercent}%)</span>
                      <span>{formatCurrency(pricing.taxAmount, pricing.currency)}</span>
                    </div>
                    <div className="flex justify-between border-t border-gold/20 pt-2.5 text-sm font-bold text-gold-light">
                      <span>Total</span>
                      <span>
                        {formatCurrency(pricing.totalAmount, pricing.currency)}
                      </span>
                    </div>
                  </div>
                )}

                {!available && availReason && (
                  <p className="rounded-xl border border-red-400/30 bg-red-950/50 p-3 text-xs text-red-200">
                    {availReason}
                  </p>
                )}

                <button
                  type="button"
                  disabled={!available || availLoading || !pricing || pricing.nights <= 0}
                  onClick={handleReserve}
                  className="btn-gold w-full py-3.5 text-sm"
                >
                  {availLoading ? "Checking Availability..." : "Reserve Now"}
                </button>
              </div>
            </div>
          </aside>
        </div>

        {/* Similar Properties */}
        {similar.length > 0 && (
          <section className="mt-20">
            <h2 className="font-serif text-3xl font-semibold text-white">
              Similar Estates in <span className="gold-shimmer-text">Galiyat</span>
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {similar.map((item) => (
                <TiltPropertyCard
                  key={item.id}
                  property={item}
                  currency={currency}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
