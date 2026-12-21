"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Mountain,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { HeroSlide, Property } from "@/types";
import { FloatingBookingPanel } from "@/components/FloatingBookingPanel";
import { MountainScene3D } from "@/components/MountainScene3D";
import { TiltPropertyCard } from "@/components/TiltPropertyCard";
import {
  AnimatedLuxuryTitle,
  GoldenAmbientBlobs,
} from "@/components/LuxuryAnimations";

interface HomeClientProps {
  featuredProperties: (Property & {
    averageRating: number | null;
    reviewCount: number;
  })[];
  heroSlides: HeroSlide[];
  currency: string;
}

const EXPERIENCE_PILLARS = [
  {
    icon: Mountain,
    title: "Breathtaking Mountain Views",
    desc: "Elevated pine ridges, drifting morning mist, and unobstructed Himalayan panoramas from every suite.",
  },
  {
    icon: Sparkles,
    title: "Bespoke Luxury Amenities",
    desc: "Handcrafted cedar interiors, stone fireplaces, heated suites, private terraces, and curated mountain dining.",
  },
  {
    icon: ShieldCheck,
    title: "Private & Secure Estates",
    desc: "Gated mountain sanctuaries with discreet 24-hour perimeter security and verified guest access.",
  },
  {
    icon: Clock,
    title: "24/7 Dedicated Concierge",
    desc: "Round-the-clock hospitality team for private transfers, dining, and tailored Galiyat excursions.",
  },
];

const DESTINATIONS = [
  {
    name: "Nathia Gali",
    intro:
      "Iconic alpine hill station draped in cedar canopies, cloud-kissed ridges, and refined mountain serenity.",
    image: "/images/hero-nathia-gali.jpg",
  },
  {
    name: "Ayubia",
    intro:
      "Tranquil sanctuary bordering Ayubia National Park with dramatic valley vistas and golden sunsets.",
    image: "/images/hero-ayubia.jpg",
  },
  {
    name: "Changla Gali",
    intro:
      "Secluded high-altitude pine woodlands offering hushed solitude and starlit mountain evenings.",
    image: "/images/hero-changla-gali.jpg",
  },
  {
    name: "Dunga Gali",
    intro:
      "Home to the scenic Pipeline Track and timeless stone cottages nestled among ancient pines.",
    image: "/images/dunga-gali-cottage.jpg",
  },
  {
    name: "Khaira Gali",
    intro:
      "Peaceful ridge-top retreats with sweeping cloudscapes and crisp alpine air.",
    image: "/images/villa-interior.jpg",
  },
  {
    name: "Other Galiyat Locations",
    intro:
      "Discover private boutique suites and mountain residences across the wider Galiyat region.",
    image: "/images/experience-bonfire.jpg",
  },
];

export function HomeClient({
  featuredProperties,
  heroSlides,
  currency,
}: HomeClientProps) {
  const slides =
    heroSlides.length > 0
      ? heroSlides
      : [
          {
            id: "default-1",
            title: "Nathia Gali Mountain Retreat",
            subtitle: "Morning Mist & Cedar Sanctuary",
            location: "Nathia Gali",
            imageUrl: "/images/hero-nathia-gali.jpg",
          },
        ];

  const [activeSlide, setActiveSlide] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const { scrollY } = useScroll();
  const heroScrollY = useTransform(scrollY, [0, 700], [0, 120]);
  const heroOpacity = useTransform(scrollY, [0, 650], [1, 0.45]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 7500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handleHeroMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
    setParallax({ x, y });
  };

  const currentSlide = slides[activeSlide];

  return (
    <div className="overflow-x-hidden bg-obsidian text-ivory">
      {/* ================================================================ */}
      {/* HERO SECTION — OBSIDIAN BLACK, 24K GOLD & TRUE 3D WEBGL DEPTH    */}
      {/* ================================================================ */}
      <section
        onMouseMove={handleHeroMove}
        className="relative flex min-h-[94vh] items-center overflow-hidden bg-black text-white"
      >
        {/* Scroll + Pointer Parallax Architectural Slide */}
        <motion.div
          style={{ y: heroScrollY, opacity: heroOpacity }}
          className="absolute inset-0"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0, scale: 1.09 }}
              animate={{
                opacity: 1,
                scale: 1.03,
                x: -parallax.x,
                y: -parallax.y,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <img
                src={currentSlide.imageUrl}
                alt={currentSlide.title}
                className="h-full w-full object-cover"
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Rich Obsidian Cinematic Vignette */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/92 via-black/62 to-black/78" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-black/50" />

        {/* Ambient Golden Blobs + True 3D Metallic Gold WebGL Scene (Zero Wireframe Lines) */}
        <GoldenAmbientBlobs />
        <MountainScene3D variant="hero" opacity={0.78} />

        {/* Hero Content Grid */}
        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 py-16 sm:px-8 lg:grid-cols-12 lg:py-20">
          {/* Left Hero Copy with Kinetic Title Animations */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="inline-flex items-center gap-2.5 rounded-full border border-gold/40 bg-black/70 px-4 py-1.5 backdrop-blur-md shadow-gold-glow">
                <span className="h-2 w-2 animate-pulse rounded-full bg-gold" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-light">
                  W HOLDINGS – GALIYAT ESTATES
                </span>
              </div>

              <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-6xl xl:text-[72px]">
                <motion.span
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  className="block"
                >
                  Your Perfect Stay
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.25 }}
                  className="block"
                >
                  in <span className="gold-shimmer-text">Galiyat</span>
                </motion.span>
              </h1>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.9, delay: 0.35 }}
                className="mt-5 h-[2px] w-28 origin-left bg-gold-gradient"
              />

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.38 }}
                className="mt-6 max-w-xl text-base leading-relaxed text-ivory/85 sm:text-lg"
              >
                Experience luxury, comfort and breathtaking views in the heart of
                Galiyat. Private mountain resorts, villas, and alpine chalets
                crafted for unforgettable highland stays.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.48 }}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                <Link href="/properties" className="btn-gold px-7 py-3.5">
                  Explore Our Properties
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/experiences" className="btn-outline-gold px-7 py-3.5">
                  <Compass className="h-4 w-4" />
                  Discover Experiences
                </Link>
              </motion.div>
            </motion.div>

            {/* Current Slide Caption + Luxury Controls */}
            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-gold/25 pt-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.26em] text-gold">
                  Signature Estate · {currentSlide.location}
                </p>
                <p className="mt-1 font-serif text-lg text-white">
                  {currentSlide.title}
                </p>
                <p className="text-xs text-ivory-muted">{currentSlide.subtitle}</p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide(
                      (prev) => (prev - 1 + slides.length) % slides.length
                    )
                  }
                  aria-label="Previous hero slide"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-black/70 text-gold-light backdrop-blur-md transition-all hover:bg-gold hover:text-black hover:shadow-gold-glow"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <div className="flex items-center gap-2">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        idx === activeSlide
                          ? "w-8 bg-gold shadow-gold-glow"
                          : "w-2 bg-ivory/30 hover:bg-gold/60"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide((prev) => (prev + 1) % slides.length)
                  }
                  aria-label="Next hero slide"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-black/70 text-gold-light backdrop-blur-md transition-all hover:bg-gold hover:text-black hover:shadow-gold-glow"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Floating Obsidian Glassmorphism Booking Panel */}
          <motion.div
            initial={{ opacity: 0, y: 28, rotateY: -6 }}
            animate={{ opacity: 1, y: 0, rotateY: 0 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            style={{ transformPerspective: 1200 }}
            className="flex justify-center lg:col-span-5 lg:justify-end"
          >
            <FloatingBookingPanel />
          </motion.div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* FEATURED PROPERTIES — OBSIDIAN & GOLD 3D GALLERY                 */}
      {/* ================================================================ */}
      <section className="relative overflow-hidden bg-obsidian-900 py-24">
        <GoldenAmbientBlobs />
        <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <AnimatedLuxuryTitle
              eyebrow="Curated Portfolio"
              title="Our Premium Hotels &"
              highlight="Resorts"
              subtitle="Discover handpicked luxury estates surrounded by the serene pine ridges and misty peaks of Galiyat."
            />
            <Link href="/properties" className="btn-outline-gold shrink-0">
              View All Properties
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
            {featuredProperties.map((property) => (
              <TiltPropertyCard
                key={property.id}
                property={property}
                currency={currency}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* THE W HOLDINGS EXPERIENCE — 3D AMBIENT GOLD DEPTH                */}
      {/* ================================================================ */}
      <section className="relative overflow-hidden border-y border-gold/15 bg-black py-24 text-ivory">
        <img
          src="/images/hero-changla-gali.jpg"
          alt="Galiyat pine forest backdrop"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black via-black/88 to-obsidian-950" />
        <MountainScene3D variant="ambient" opacity={0.65} />

        <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
          <AnimatedLuxuryTitle
            align="center"
            eyebrow="The W Holdings Standard"
            title="More Than a"
            highlight="Stay"
            subtitle="It's an experience of peace, nature and elevated luxury across the stunning landscapes of Galiyat."
          />

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {EXPERIENCE_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.55, delay: idx * 0.09 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="luxury-card group rounded-3xl p-7 backdrop-blur-md transition-all duration-300 hover:border-gold/70 hover:shadow-gold-glow"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/35 bg-gold/10 text-gold transition-all duration-300 group-hover:bg-gold-gradient group-hover:text-black group-hover:shadow-gold-glow">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-6 font-serif text-xl font-semibold text-white group-hover:text-gold-light">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ivory-muted">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-14 text-center">
            <Link href="/experiences" className="btn-gold px-8 py-3.5">
              Discover More
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* SIGNATURE DESTINATIONS — 3D PARALLAX CARDS                       */}
      {/* ================================================================ */}
      <section className="relative overflow-hidden bg-obsidian-900 py-24">
        <GoldenAmbientBlobs />
        <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
          <AnimatedLuxuryTitle
            eyebrow="Explore The Highlands"
            title="Signature Galiyat"
            highlight="Destinations"
            subtitle="From the mist-covered ridges of Nathia Gali to the quiet deodar forests of Changla Gali, select your ideal alpine sanctuary."
          />

          <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {DESTINATIONS.map((dest, idx) => (
              <motion.div
                key={dest.name}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.06 }}
                whileHover={{ y: -8 }}
                className="group relative flex h-80 flex-col justify-end overflow-hidden rounded-3xl border border-gold/20 bg-black shadow-luxury transition-all duration-500 hover:border-gold/70 hover:shadow-gold-glow"
              >
                <img
                  src={dest.image}
                  alt={dest.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />

                <div className="relative z-10 p-6 text-white">
                  <h3 className="font-serif text-2xl font-semibold text-white transition-colors group-hover:text-gold-light">
                    {dest.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-ivory/80">
                    {dest.intro}
                  </p>
                  <Link
                    href={`/properties?destination=${encodeURIComponent(dest.name)}`}
                    className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light transition-all group-hover:gap-3"
                  >
                    Explore Properties
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
