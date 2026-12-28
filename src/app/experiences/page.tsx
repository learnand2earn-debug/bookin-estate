"use client";

import { EstateImage } from "@/components/EstateImage";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Compass, MapPin } from "lucide-react";
import type { Experience } from "@/types";

export default function ExperiencesPage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/experiences", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setExperiences(data.experiences || []))
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    "All",
    ...Array.from(new Set(experiences.map((e) => e.category))),
  ];

  const visible =
    selectedCategory === "All"
      ? experiences
      : experiences.filter((e) => e.category === selectedCategory);

  return (
    <div className="min-h-screen bg-cream pb-24">
      <section className="relative overflow-hidden bg-forest py-20 text-white">
        <EstateImage
          priority
          sizes="(min-width: 1024px) calc(100vw - 230px), 100vw"
          src="/images/experience-bonfire.jpg"
          alt="Galiyat mountain bonfire experience"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest/85 to-forest/65" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-gold">
            <Compass className="h-4 w-4" />
            Curated Mountain Living
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-6xl">
            Galiyat <span className="text-gold">Experiences</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-cream/80">
            From guided alpine hikes along pine ridges to starlit bonfire
            dining, immerse yourself in the serene rhythm of Galiyat.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 pt-12 sm:px-8">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? "bg-gold-gradient text-black shadow-gold-glow"
                  : "border border-gold/25 bg-obsidian-800 text-ivory hover:border-gold hover:text-gold-light"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 animate-pulse rounded-3xl bg-obsidian-800/70" />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((exp, idx) => (
              <motion.article
                key={exp.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="luxury-card group overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1.5 hover:border-gold/70 hover:shadow-gold-glow"
              >
                <div className="relative h-60 overflow-hidden bg-black">
                  <EstateImage
                    sizes="(min-width: 1280px) 384px, (min-width: 768px) 45vw, 94vw"
                    src={exp.imageUrl}
                    alt={exp.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="absolute left-4 top-4 rounded-full border border-gold/35 bg-black/80 px-3 py-1 text-[11px] font-semibold text-gold-light backdrop-blur-md">
                    {exp.category}
                  </span>
                </div>
                <div className="p-6">
                  <h2 className="font-serif text-2xl font-semibold text-white group-hover:text-gold-light">
                    {exp.title}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-ivory-muted">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-gold" />
                      {exp.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-gold" />
                      {exp.duration}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-ivory-muted">
                    {exp.description}
                  </p>
                  <Link
                    href="/contact"
                    className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-light hover:text-gold"
                  >
                    Inquire With Concierge
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
