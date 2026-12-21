"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { useApp } from "@/components/AppContext";

export default function ContactPage() {
  const { settings } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback("");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "contact",
          name,
          email,
          phone,
          subject,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send message.");
        return;
      }
      setFeedback(data.message);
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappNum = (settings?.whatsappNumber || "923000000000").replace(/\D/g, "");

  return (
    <div className="min-h-screen bg-cream pb-24">
      <section className="bg-forest py-16 text-white">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">
            24/7 Hospitality Desk
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
            Contact Our Concierge
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-cream/75 sm:text-base">
            Reach out for private villa inquiries, group retreats, custom
            experiences, or assistance with an existing reservation.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-12 grid max-w-7xl grid-cols-1 gap-10 px-6 sm:px-8 lg:grid-cols-12">
        {/* Contact Info */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl bg-forest p-8 text-cream shadow-luxury">
            <h2 className="font-serif text-2xl font-semibold text-gold-light">
              Direct Channels
            </h2>
            <p className="mt-2 text-xs text-cream/70">
              All contact details below are configurable via Admin → Website
              Settings.
            </p>
            <ul className="mt-6 space-y-5 text-sm">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div>
                  <p className="text-xs text-cream/60">Business Phone</p>
                  <p className="font-semibold text-white">
                    {settings?.contactPhone || "+92 300 0000000"}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div>
                  <p className="text-xs text-cream/60">WhatsApp Concierge</p>
                  <a
                    href={`https://wa.me/${whatsappNum}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-gold-light underline"
                  >
                    Chat on WhatsApp (+{whatsappNum})
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div>
                  <p className="text-xs text-cream/60">Email</p>
                  <p className="font-semibold text-white">
                    {settings?.contactEmail || "reservations@wholdings-galiyat.example"}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div>
                  <p className="text-xs text-cream/60">Office Address</p>
                  <p className="font-semibold text-white">
                    {settings?.officeAddress ||
                      "Nathia Gali, Khyber Pakhtunkhwa, Pakistan"}
                  </p>
                </div>
              </li>
            </ul>
          </div>

          <div className="h-64 overflow-hidden rounded-3xl border border-forest/15 bg-white shadow-sm">
            <iframe
              title="W Holdings Galiyat Office Location"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                settings?.mapEmbedQuery || "Nathia Gali, Khyber Pakhtunkhwa, Pakistan"
              )}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
              className="h-full w-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        {/* Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="luxury-card rounded-3xl p-8 lg:col-span-7"
        >
          <h2 className="font-serif text-3xl font-semibold text-white">
            Send Us a <span className="gold-shimmer-text">Message</span>
          </h2>
          <p className="mt-2 text-sm text-ivory-muted">
            Tell us about your preferred travel dates, group size, or special
            requests.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Your full name"
                className="input-dark"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="input-dark"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 1234567"
                className="input-dark"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                Subject *
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                placeholder="Private villa booking inquiry"
                className="input-dark"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                Message *
              </label>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                placeholder="Share your message or itinerary details..."
                className="input-dark"
              />
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-xl border border-red-400/35 bg-red-950/60 px-4 py-3 text-xs text-red-200">
              {error}
            </p>
          )}
          {feedback && (
            <p className="mt-4 flex items-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-xs text-gold-light">
              <CheckCircle2 className="h-4 w-4 text-gold" />
              {feedback}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-gold mt-6 px-8 py-3.5"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}
