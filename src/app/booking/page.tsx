"use client";

import { EstateImage } from "@/components/EstateImage";
import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  Landmark,
  Lock,
  Smartphone,
  Wallet,
} from "lucide-react";
import type { Booking, PaymentMethod, Property } from "@/types";
import { cn, formatCurrency, getTodayISO } from "@/lib/utils";
import { useApp } from "@/components/AppContext";
import { BrandLogo } from "@/components/BrandLogo";

interface Pricing {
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

function BookingFlowInner() {
  const searchParams = useSearchParams();
  const { user, settings } = useApp();

  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedSlug, setSelectedSlug] = useState(
    searchParams.get("property") || ""
  );
  const [checkIn, setCheckIn] = useState(
    searchParams.get("checkIn") || getTodayISO(2)
  );
  const [checkOut, setCheckOut] = useState(
    searchParams.get("checkOut") || getTodayISO(4)
  );
  const [guests, setGuests] = useState(Number(searchParams.get("guests") || 2));
  const [roomsCount, setRoomsCount] = useState(
    Number(searchParams.get("rooms") || 1)
  );

  // Guest details
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestCnic, setGuestCnic] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  // Payment
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("pay_at_property");

  // Availability & submission
  const [available, setAvailable] = useState(true);
  const [availReason, setAvailReason] = useState("");
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch("/api/properties", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        const list = (data.properties || []) as Property[];
        setProperties(list);
        if (!selectedSlug && list.length > 0) {
          setSelectedSlug(list[0].slug);
        }
      })
      .catch(() => {});
  }, [selectedSlug]);

  useEffect(() => {
    if (user) {
      setGuestName((prev) => prev || user.fullName);
      setGuestEmail((prev) => prev || user.email);
      setGuestPhone((prev) => prev || user.phone);
      setGuestCnic((prev) => prev || user.cnic || "");
    }
  }, [user]);

  const selectedProperty = properties.find((p) => p.slug === selectedSlug);

  useEffect(() => {
    if (!selectedSlug || !checkIn || !checkOut) return;
    const qs = new URLSearchParams({
      checkIn,
      checkOut,
      rooms: String(roomsCount),
    });
    fetch(`/api/properties/${selectedSlug}/availability?${qs.toString()}`, {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((data) => {
        setAvailable(Boolean(data.available));
        setAvailReason(data.reason || "");
        setPricing(data.pricing || null);
      })
      .catch(() => {});
  }, [selectedSlug, checkIn, checkOut, roomsCount]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProperty) return;
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: selectedProperty.id,
          checkIn,
          checkOut,
          guests,
          roomsCount,
          guestName,
          guestEmail,
          guestPhone,
          guestCnic: guestCnic || undefined,
          specialRequests: specialRequests || undefined,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to complete reservation.");
        return;
      }
      setConfirmedBooking(data.booking);
      setNotice(data.notice || "");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Network error while submitting reservation.");
    } finally {
      setSubmitting(false);
    }
  };

  // STEP 8: BOOKING CONFIRMATION VIEW
  if (confirmedBooking) {
    return (
      <div className="min-h-screen bg-obsidian py-14 text-ivory">
        <div className="mx-auto max-w-3xl px-6 sm:px-8">
          <div className="luxury-card overflow-hidden rounded-3xl border-gold/40 shadow-luxury">
            <div className="border-b border-gold/20 bg-black px-8 py-8 text-center text-ivory">
              <BrandLogo className="mx-auto" />
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/15 px-4 py-1.5 text-xs font-semibold text-gold-light">
                <CheckCircle2 className="h-4 w-4" />
                Reservation Recorded
              </div>
              <h1 className="mt-3 font-serif text-3xl font-semibold text-white">
                Thank You, {confirmedBooking.guestName}
              </h1>
              <p className="mt-1 text-sm text-ivory-muted">
                Booking Reference:{" "}
                <strong className="text-gold-light">
                  {confirmedBooking.bookingReference}
                </strong>
              </p>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-gold/15 bg-black/55 p-5 text-sm sm:grid-cols-2">
                <div>
                  <span className="text-xs text-ivory-muted">Property</span>
                  <p className="font-semibold text-white">
                    {confirmedBooking.propertyName}
                  </p>
                  <p className="text-xs text-ivory-muted">
                    {confirmedBooking.destination}, Galiyat
                  </p>
                </div>
                <div>
                  <span className="text-xs text-ivory-muted">Dates</span>
                  <p className="font-semibold text-white">
                    {confirmedBooking.checkIn} → {confirmedBooking.checkOut}
                  </p>
                  <p className="text-xs text-ivory-muted">
                    {confirmedBooking.nights} night(s) · {confirmedBooking.guests}{" "}
                    guest(s) · {confirmedBooking.roomsCount} room(s)
                  </p>
                </div>
                <div>
                  <span className="text-xs text-ivory-muted">
                    Booking Status
                  </span>
                  <p className="font-semibold text-gold-light">
                    {confirmedBooking.bookingStatus}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-ivory-muted">
                    Payment Status
                  </span>
                  <p className="font-semibold text-white">
                    {confirmedBooking.paymentStatus} (
                    {confirmedBooking.paymentMethod.replaceAll("_", " ")})
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-2 border-t border-gold/15 pt-5 text-sm">
                <div className="flex justify-between">
                  <span className="text-ivory-muted">Accommodation</span>
                  <span>
                    {formatCurrency(
                      confirmedBooking.subtotal,
                      confirmedBooking.currency
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ivory-muted">Cleaning / Service Fee</span>
                  <span>
                    {formatCurrency(
                      confirmedBooking.cleaningFee,
                      confirmedBooking.currency
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ivory-muted">Taxes</span>
                  <span>
                    {formatCurrency(
                      confirmedBooking.taxAmount,
                      confirmedBooking.currency
                    )}
                  </span>
                </div>
                <div className="flex justify-between border-t border-gold/20 pt-3 font-serif text-xl font-bold text-gold-light">
                  <span>Total Amount</span>
                  <span>
                    {formatCurrency(
                      confirmedBooking.totalAmount,
                      confirmedBooking.currency
                    )}
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <a
                  href={`/api/bookings/${confirmedBooking.id}/receipt`}
                  className="btn-gold"
                >
                  <Download className="h-4 w-4" />
                  Download Receipt
                </a>
                <Link href="/account" className="btn-outline-gold">
                  View My Bookings
                </Link>
                <Link
                  href="/properties"
                  className="rounded-full border border-gold/25 px-6 py-3 text-sm font-semibold text-ivory hover:border-gold hover:text-gold-light"
                >
                  Browse More Estates
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const pm = settings?.paymentMethods;
  const paymentOptions: {
    id: PaymentMethod;
    label: string;
    desc: string;
    icon: React.ElementType;
    enabled: boolean;
  }[] = [
    {
      id: "pay_at_property",
      label: "Cash / Pay at Property",
      desc: "Settle directly at the estate reception upon check-in.",
      icon: Wallet,
      enabled: pm?.payAtPropertyEnabled ?? true,
    },
    {
      id: "bank_transfer",
      label: "Bank Transfer",
      desc: pm?.bankDetails || "Transfer to our verified corporate account.",
      icon: Landmark,
      enabled: pm?.bankTransferEnabled ?? true,
    },
    {
      id: "jazzcash",
      label: "JazzCash",
      desc: pm?.jazzCashConfigured
        ? "Pay securely via JazzCash merchant checkout."
        : "Not configured — add JAZZCASH credentials in environment variables.",
      icon: Smartphone,
      enabled: Boolean(pm?.jazzCashConfigured),
    },
    {
      id: "easypaisa",
      label: "Easypaisa",
      desc: pm?.easypaisaConfigured
        ? "Pay securely via Easypaisa merchant checkout."
        : "Not configured — add EASYPAISA credentials in environment variables.",
      icon: Smartphone,
      enabled: Boolean(pm?.easypaisaConfigured),
    },
    {
      id: "card",
      label: "Online Card Payment",
      desc: pm?.cardGatewayConfigured
        ? "Visa / Mastercard via server-verified payment gateway."
        : "Not configured — add STRIPE_SECRET_KEY to enable live card charges.",
      icon: CreditCard,
      enabled: Boolean(pm?.cardGatewayConfigured),
    },
  ];

  return (
    <div className="min-h-screen bg-cream pb-24">
      {/* Banner */}
      <section className="bg-forest py-12 text-white">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">
            Direct Reservation Workflow
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-5xl">
            Complete Your Stay Reservation
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-cream/75">
            Server-verified availability check, transparent pricing breakdown,
            and instant booking reference generation.
          </p>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="mx-auto mt-10 grid max-w-7xl grid-cols-1 gap-8 px-6 sm:px-8 lg:grid-cols-12"
      >
        {/* Left: Steps 1–7 */}
        <div className="space-y-8 lg:col-span-8">
          {/* Step 1-4: Property, Dates & Availability */}
          <section className="luxury-card rounded-3xl p-7">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-gold-light">
              <Building2 className="h-5 w-5 text-gold" />
              1. Property, Dates &amp; Availability
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  Selected Property
                </label>
                <select
                  value={selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  className="input-dark"
                  required
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.slug} className="bg-black">
                      {p.name} — {p.destination} (
                      {formatCurrency(p.pricePerNight, settings?.currency || "PKR")}
                      /night)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  Check-in Date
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
                  className="input-dark [color-scheme:dark]"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  Check-out Date
                </label>
                <input
                  type="date"
                  min={checkIn || getTodayISO(1)}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="input-dark [color-scheme:dark]"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  Guests
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="input-dark"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                    <option key={n} value={n} className="bg-black">
                      {n} {n === 1 ? "Guest" : "Guests"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  Rooms
                </label>
                <select
                  value={roomsCount}
                  onChange={(e) => setRoomsCount(Number(e.target.value))}
                  className="input-dark"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n} className="bg-black">
                      {n} {n === 1 ? "Room" : "Rooms"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5">
              {available ? (
                <div className="flex items-center gap-2 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-xs font-medium text-gold-light">
                  <CheckCircle2 className="h-4 w-4 text-gold" />
                  Selected dates are currently open for reservation. Availability
                  is re-verified on the server when confirming.
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-red-400/35 bg-red-950/60 px-4 py-3 text-xs font-medium text-red-200">
                  <AlertCircle className="h-4 w-4" />
                  {availReason || "Selected dates are unavailable."}
                </div>
              )}
            </div>
          </section>

          {/* Step 5: Guest Details */}
          <section className="luxury-card rounded-3xl p-7">
            <h2 className="font-serif text-2xl font-semibold text-gold-light">
              2. Guest Details
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="e.g. Usman Ahmed"
                  required
                  className="input-dark"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="input-dark"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+92 300 1234567"
                  required
                  className="input-dark"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  CNIC{" "}
                  {selectedProperty?.cnicRequired
                    ? "(Required by Property Policy) *"
                    : "(Optional)"}
                </label>
                <input
                  type="text"
                  value={guestCnic}
                  onChange={(e) => setGuestCnic(e.target.value)}
                  placeholder="XXXXX-XXXXXXX-X"
                  required={Boolean(selectedProperty?.cnicRequired)}
                  className="input-dark"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  Special Requests (Optional)
                </label>
                <textarea
                  rows={3}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Early check-in request, mountain view preference, bonfire setup..."
                  className="input-dark"
                />
              </div>
            </div>
          </section>

          {/* Step 7: Configurable Payment Method */}
          <section className="luxury-card rounded-3xl p-7">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-gold-light">
              <Lock className="h-5 w-5 text-gold" />
              3. Payment Method
            </h2>
            <p className="mt-1 text-xs text-ivory-muted">
              Select your preferred settlement method. Online gateways require
              server merchant credentials to process live charges.
            </p>

            <div className="mt-5 space-y-3">
              {paymentOptions.map((opt) => {
                const Icon = opt.icon;
                const selected = paymentMethod === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition-all",
                      !opt.enabled && "cursor-not-allowed opacity-50 bg-black/30",
                      selected && opt.enabled
                        ? "border-gold bg-gold/10 shadow-gold-glow"
                        : "border-gold/20 bg-black/50 hover:border-gold/55"
                    )}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.id}
                      disabled={!opt.enabled}
                      checked={selected}
                      onChange={() => setPaymentMethod(opt.id)}
                      className="mt-1 accent-gold"
                    />
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-white">
                          {opt.label}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                            opt.enabled
                              ? "border border-gold/40 bg-gold/15 text-gold-light"
                              : "bg-white/5 text-ivory-muted"
                          )}
                        >
                          {opt.enabled ? "Available" : "Gateway Not Configured"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ivory-muted">
                        {opt.desc}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Step 6 Booking Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-8 rounded-3xl border border-gold/35 bg-forest p-6 text-cream shadow-luxury">
            <h2 className="font-serif text-2xl font-semibold text-white">
              Booking Summary
            </h2>

            {selectedProperty && (
              <div className="mt-4 flex gap-3 rounded-2xl bg-forest-950/60 p-3">
                <EstateImage
                  sizes="80px"
                  src={
                    selectedProperty.images[0]?.url ||
                    "/images/hero-nathia-gali.jpg"
                  }
                  alt={selectedProperty.name}
                  className="h-16 w-20 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate font-serif text-base font-semibold text-gold-light">
                    {selectedProperty.name}
                  </p>
                  <p className="text-xs text-cream/70">
                    {selectedProperty.destination}, Galiyat
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-cream/65">
                    <Calendar className="h-3 w-3 text-gold" />
                    {checkIn} → {checkOut}
                  </p>
                </div>
              </div>
            )}

            {pricing && (
              <div className="mt-5 space-y-2.5 border-t border-gold/20 pt-5 text-sm">
                <div className="flex justify-between text-cream/80">
                  <span>
                    {formatCurrency(pricing.nightlyRate, pricing.currency)} ×{" "}
                    {pricing.nights} night(s) × {pricing.rooms} room(s)
                  </span>
                  <span>{formatCurrency(pricing.subtotal, pricing.currency)}</span>
                </div>
                <div className="flex justify-between text-cream/80">
                  <span>Cleaning / Service Fee</span>
                  <span>
                    {formatCurrency(pricing.cleaningFee, pricing.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-cream/80">
                  <span>Taxes ({pricing.taxPercent}%)</span>
                  <span>{formatCurrency(pricing.taxAmount, pricing.currency)}</span>
                </div>
                <div className="flex justify-between border-t border-gold/20 pt-3 font-serif text-xl font-bold text-gold-light">
                  <span>Total</span>
                  <span>
                    {formatCurrency(pricing.totalAmount, pricing.currency)}
                  </span>
                </div>
              </div>
            )}

            {error && (
              <p className="mt-4 rounded-xl border border-red-400/40 bg-red-950/60 p-3 text-xs text-red-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !available || !pricing || pricing.nights <= 0}
              className="btn-gold mt-6 w-full py-3.5 text-sm"
            >
              {submitting ? "Confirming Reservation..." : "Confirm Reservation"}
            </button>

            <p className="mt-3 text-center text-[11px] text-cream/60">
              Your booking is protected against double-reservations via
              server-side availability verification.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream p-12 text-center text-forest">
          Preparing reservation form...
        </div>
      }
    >
      <BookingFlowInner />
    </Suspense>
  );
}
