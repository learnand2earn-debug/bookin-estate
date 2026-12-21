"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useApp } from "@/components/AppContext";

export function Footer() {
  const { settings } = useApp();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitting(true);
    setStatus("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "newsletter", email }),
      });
      const data = await res.json();
      setStatus(res.ok ? data.message : data.error || "Unable to subscribe.");
      if (res.ok) setEmail("");
    } catch {
      setStatus("Unable to subscribe right now.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-gold/20 bg-[#040406] text-ivory">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <BrandLogo className="items-start" />
            <p className="mt-5 text-sm leading-relaxed text-ivory-muted">
              Curated luxury hotels, mountain resorts, private villas, and alpine
              chalets across Nathia Gali, Ayubia, Changla Gali, and Dunga Gali.
            </p>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-gold-light">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              <li>
                <Link href="/properties" className="hover:text-gold-light">
                  Our Properties
                </Link>
              </li>
              <li>
                <Link href="/experiences" className="hover:text-gold-light">
                  Galiyat Experiences
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-gold-light">
                  Visual Gallery
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-gold-light">
                  About W Holdings
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-gold-light">
                  Contact Concierge
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-gold-light">
                  Guest Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-gold-light">
              Popular Destinations
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              {[
                "Nathia Gali",
                "Ayubia",
                "Changla Gali",
                "Dunga Gali",
                "Khaira Gali",
              ].map((dest) => (
                <li key={dest}>
                  <Link
                    href={`/properties?destination=${encodeURIComponent(dest)}`}
                    className="hover:text-gold-light"
                  >
                    {dest}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-gold-light">
              Concierge &amp; Updates
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>
                  {settings?.officeAddress ||
                    "Nathia Gali, Khyber Pakhtunkhwa, Pakistan"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold" />
                <span>{settings?.contactPhone || "+92 300 0000000"}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold" />
                <span>
                  {settings?.contactEmail || "reservations@wholdings-galiyat.com"}
                </span>
              </li>
            </ul>

            <form onSubmit={handleSubscribe} className="mt-5">
              <label className="block text-xs font-medium uppercase tracking-wider text-gold">
                Private Newsletter
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  className="input-dark py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-gold shrink-0 px-3.5 py-2"
                  aria-label="Subscribe to newsletter"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
              {status && (
                <p className="mt-2 text-xs text-gold-light">{status}</p>
              )}
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gold/15 pt-8 text-xs text-ivory-muted sm:flex-row">
          <p>
            © {new Date().getFullYear()}{" "}
            {settings?.brandName || "W HOLDINGS – GALIYAT ESTATES"}. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/policies#privacy" className="hover:text-gold-light">
              Privacy Policy
            </Link>
            <Link href="/policies#terms" className="hover:text-gold-light">
              Terms &amp; Conditions
            </Link>
            <Link href="/policies#cancellation" className="hover:text-gold-light">
              Cancellation Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
