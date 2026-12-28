import { EstateImage } from "@/components/EstateImage";
import React from "react";
import Link from "next/link";
import { Compass, HeartHandshake, Mountain, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "About Us",
  description:
    "Discover the vision, mission, and hospitality philosophy of W Holdings – Galiyat Estates.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-cream pb-24">
      {/* Hero */}
      <section className="relative overflow-hidden bg-forest py-20 text-white">
        <EstateImage
          priority
          sizes="(min-width: 1024px) calc(100vw - 230px), 100vw"
          src="/images/hero-nathia-gali.jpg"
          alt="Galiyat Estates architecture"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest/85 to-forest/65" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">
            W HOLDINGS – GALIYAT ESTATES
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold leading-tight sm:text-6xl">
            Redefining Luxury Stays in <span className="text-gold">Galiyat</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/80">
            A dedicated mountain hospitality platform connecting travelers with
            refined resorts, private villas, alpine chalets, and peaceful
            holiday residences across Khyber Pakhtunkhwa&apos;s pine highlands.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-6 pt-16 sm:px-8">
        {/* Introduction */}
        <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold-dark">
              Our Story
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-white sm:text-4xl">
              Crafted for Serene Mountain Hospitality
            </h2>
            <p className="mt-5 text-sm leading-7 text-ivory/80 sm:text-base">
              W Holdings – Galiyat Estates was conceived around a clear idea:
              experiencing the natural grandeur of Nathia Gali, Ayubia, Changla
              Gali, and Dunga Gali should be paired with transparent booking,
              thoughtful architectural comfort, and attentive guest care.
            </p>
            <p className="mt-4 text-sm leading-7 text-charcoal-light sm:text-base">
              Every listing presented on the platform is managed through our
              centralized estate system so availability, nightly pricing,
              policies, and guest communication remain accurate and dependable.
            </p>
          </div>
          <div className="overflow-hidden rounded-3xl border border-gold/25 shadow-luxury lg:col-span-6">
            <EstateImage
              sizes="(min-width: 1024px) 550px, 100vw"
              src="/images/villa-interior.jpg"
              alt="Luxury alpine chalet interior"
              className="h-96 w-full object-cover"
            />
          </div>
        </section>

        {/* Vision, Mission, Commitment */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              title: "Our Vision",
              text: "To set a modern benchmark for mountain hospitality in Galiyat—harmonizing alpine architecture, natural preservation, and effortless digital booking.",
            },
            {
              title: "Our Mission",
              text: "To provide guests and families with curated, well-maintained retreats supported by transparent rates, verified availability, and responsive concierge service.",
            },
            {
              title: "Our Commitment",
              text: "We prioritize guest privacy, clear cancellation policies, honest listing details, and respectful stewardship of Galiyat’s pine forests and mountain communities.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="luxury-card rounded-3xl p-8"
            >
              <h3 className="font-serif text-2xl font-semibold text-gold-light">
                {item.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-ivory-muted">
                {item.text}
              </p>
            </div>
          ))}
        </section>

        {/* Why Choose Us */}
        <section className="rounded-3xl bg-forest p-10 text-cream sm:p-14">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">
              Guest Experience
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-white sm:text-4xl">
              Why Choose W Holdings – Galiyat Estates
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Mountain,
                title: "Prime Highland Locations",
                desc: "Handpicked settings across Nathia Gali, Ayubia, Changla Gali, Dunga Gali, and Khaira Gali.",
              },
              {
                icon: ShieldCheck,
                title: "Reliable Reservations",
                desc: "Server-verified availability checks help prevent double-bookings and last-minute surprises.",
              },
              {
                icon: HeartHandshake,
                title: "Dedicated Concierge",
                desc: "Direct support for families, private groups, and bespoke mountain itineraries.",
              },
              {
                icon: Compass,
                title: "Curated Local Experiences",
                desc: "From forest walks to twilight bonfires, every stay connects you with Galiyat’s nature.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-gold/20 bg-forest-800/75 p-6"
                >
                  <Icon className="h-6 w-6 text-gold" />
                  <h3 className="mt-4 font-serif text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-cream/75">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/properties" className="btn-gold">
              Explore Our Properties
            </Link>
            <Link href="/contact" className="btn-outline-gold">
              Speak With Concierge
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
