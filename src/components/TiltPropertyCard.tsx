"use client";

import { EstateImage } from "@/components/EstateImage";
import React, { useState } from "react";
import Link from "next/link";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  Heart,
  MapPin,
  Star,
  Users,
} from "lucide-react";
import type { Property } from "@/types";
import { cn, formatCurrency } from "@/lib/utils";
import { useApp } from "@/components/AppContext";

interface TiltPropertyCardProps {
  property: Property & {
    averageRating?: number | null;
    reviewCount?: number;
  };
  currency?: string;
  queryString?: string;
}

export function TiltPropertyCard({
  property,
  currency = "PKR",
  queryString = "",
}: TiltPropertyCardProps) {
  const { wishlistIds, toggleWishlist } = useApp();
  const rotateX = useSpring(0, { stiffness: 240, damping: 22 });
  const rotateY = useSpring(0, { stiffness: 240, damping: 22 });
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const opacity = useMotionValue(0);
  const background = useMotionTemplate`radial-gradient(circle 260px at ${glareX}% ${glareY}%, rgba(245, 217, 139, 0.14), transparent 70%)`;
  const [wishMessage, setWishMessage] = useState("");
  const isSaved = wishlistIds.includes(property.id);

  const primaryImg =
    property.images.find((i) => i.isPrimary)?.url ||
    property.images[0]?.url ||
    "/images/hero-nathia-gali.jpg";

  const detailHref = queryString
    ? `/properties/${property.slug}?${queryString}`
    : `/properties/${property.slug}`;

  const bookHref = queryString
    ? `/booking?property=${property.slug}&${queryString}`
    : `/booking?property=${property.slug}`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateX.set(-(py - 0.5) * 9);
    rotateY.set((px - 0.5) * 9);
    glareX.set(px * 100);
    glareY.set(py * 100);
    opacity.set(1);
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleWishlist(property.id);
    if (!res.ok && res.error) {
      setWishMessage(res.error);
      setTimeout(() => setWishMessage(""), 2800);
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
        opacity.set(0);
      }}
      transition={{ type: "spring", stiffness: 240, damping: 22 }}
      style={{ rotateX, rotateY, transformPerspective: 1200, transformStyle: "preserve-3d" }}
      className="luxury-card group relative flex flex-col overflow-hidden rounded-3xl transition-all duration-500 hover:-translate-y-2 hover:border-gold/70 hover:shadow-gold-glow"
    >
      {/* Dynamic 3D Golden Glare Sheen */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{ opacity, background }}
      />

      {/* Image Container */}
      <div className="relative h-64 overflow-hidden bg-black">
        <EstateImage
          sizes="(min-width: 1280px) 384px, (min-width: 768px) 45vw, 94vw"
          src={primaryImg}
          alt={property.name}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />

        {/* Top badges */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span
            className={cn(
              "rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-md",
              property.availabilityStatus === "Available"
                ? "border border-gold/40 bg-black/75 text-gold-light"
                : property.availabilityStatus === "Limited"
                ? "border border-amber-400/50 bg-black/80 text-amber-300"
                : "border border-red-400/40 bg-black/80 text-red-300"
            )}
          >
            {property.availabilityStatus}
          </span>

          <button
            type="button"
            onClick={handleWishlist}
            aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-all",
              isSaved
                ? "bg-gold text-black shadow-gold-glow"
                : "border border-gold/25 bg-black/65 text-ivory hover:bg-gold hover:text-black"
            )}
          >
            <Heart className={cn("h-4 w-4", isSaved && "fill-current")} />
          </button>
        </div>

        {/* Bottom image overlay */}
        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-gold-light">
              <MapPin className="h-3.5 w-3.5" />
              {property.destination}, Galiyat
            </span>
            <p className="text-[11px] text-ivory/75">{property.category}</p>
          </div>
          <Link
            href={detailHref}
            aria-label={`Open ${property.name}`}
            className="flex h-10 w-10 translate-y-1 items-center justify-center rounded-full bg-gold-gradient text-black opacity-95 shadow-gold-glow transition-all duration-300 group-hover:translate-y-0 group-hover:scale-105"
          >
            <ArrowUpRight className="h-5 w-5" />
          </Link>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-xl font-semibold text-white transition-colors group-hover:text-gold-light">
            <Link href={detailHref}>{property.name}</Link>
          </h3>

          {property.averageRating !== null &&
          property.averageRating !== undefined &&
          (property.reviewCount || 0) > 0 && (
            <div className="flex shrink-0 items-center gap-1 rounded-full border border-gold/30 bg-black/60 px-2.5 py-1 text-xs font-semibold text-gold-light">
              <Star className="h-3.5 w-3.5 fill-gold text-gold" />
              <span>{property.averageRating.toFixed(1)}</span>
              <span className="text-ivory-muted">({property.reviewCount})</span>
            </div>
          )}
        </div>

        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-ivory-muted">
          {property.shortDescription}
        </p>

        {/* Specs */}
        <div className="mt-4 flex flex-wrap items-center gap-4 border-y border-gold/15 py-3 text-xs text-ivory/80">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-gold" />
            Up to {property.maxGuests} Guests
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="h-3.5 w-3.5 text-gold" />
            {property.bedrooms} Bed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bath className="h-3.5 w-3.5 text-gold" />
            {property.bathrooms} Bath
          </span>
        </div>

        {wishMessage && (
          <p className="mt-2 text-xs font-medium text-gold-light">
            {wishMessage}
          </p>
        )}

        {/* Price & Actions */}
        <div className="mt-5 flex flex-wrap items-end justify-between gap-3 pt-1">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-ivory-muted">
              Starting from
            </p>
            <p className="font-serif text-xl font-bold text-gold-light">
              {formatCurrency(property.pricePerNight, currency)}
              <span className="font-sans text-xs font-normal text-ivory-muted">
                {" "}
                / night
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={detailHref}
              className="rounded-full border border-gold/30 px-4 py-2 text-xs font-semibold text-ivory transition-all hover:border-gold hover:bg-gold/15 hover:text-gold-light"
            >
              View Details
            </Link>
            <Link href={bookHref} className="btn-gold px-4 py-2 text-xs">
              Book Now
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
