"use client";

import { EstateImage } from "@/components/EstateImage";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  Heart,
  LogOut,
  ShieldCheck,
  User,
  XCircle,
} from "lucide-react";
import type { Booking, Property } from "@/types";
import { useApp } from "@/components/AppContext";
import { formatCurrency, getTodayISO } from "@/lib/utils";
import { TiltPropertyCard } from "@/components/TiltPropertyCard";

type Tab = "bookings" | "wishlist" | "payments" | "profile";

export default function AccountDashboardPage() {
  const router = useRouter();
  const { user, loadingUser, refreshUser, logout } = useApp();

  const [tab, setTab] = useState<Tab>("bookings");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [wishlistProps, setWishlistProps] = useState<Property[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Profile form
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [cnic, setCnic] = useState("");
  const [address, setAddress] = useState("");
  const [profileMsg, setProfileMsg] = useState("");

  useEffect(() => {
    if (!loadingUser && !user) {
      router.push("/auth");
    }
  }, [loadingUser, user, router]);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setPhone(user.phone);
    setCnic(user.cnic || "");
    setAddress(user.address || "");

    setLoadingData(true);
    Promise.all([
      fetch("/api/bookings", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/wishlists", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([bData, wData]) => {
        setBookings(bData.bookings || []);
        setWishlistProps(wData.properties || []);
      })
      .finally(() => setLoadingData(false));
  }, [user]);

  const handleCancelBooking = async (bookingId: string) => {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel" }),
    });
    if (res.ok) {
      const data = await res.json();
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? data.booking : b))
      );
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg("");
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, phone, cnic, address }),
    });
    if (res.ok) {
      await refreshUser();
      setProfileMsg("Profile updated successfully.");
    } else {
      const data = await res.json();
      setProfileMsg(data.error || "Unable to update profile.");
    }
  };

  if (loadingUser || !user) {
    return (
      <div className="min-h-screen bg-cream p-12 text-center text-forest">
        Loading guest dashboard...
      </div>
    );
  }

  const today = getTodayISO(0);
  const upcoming = bookings.filter(
    (b) => b.bookingStatus !== "Cancelled" && b.checkOut >= today
  );
  const previous = bookings.filter(
    (b) => b.bookingStatus === "Cancelled" || b.checkOut < today
  );

  return (
    <div className="min-h-screen bg-cream pb-24">
      {/* Header */}
      <section className="bg-forest py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold">
              Guest Concierge Portal
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
              Welcome, {user.fullName}
            </h1>
            <p className="mt-1 flex items-center gap-2 text-xs text-cream/75">
              <span>{user.email}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-gold-light">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {user.emailVerified ? "Email Verified" : "Email Pending Verification"}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user.role === "admin" && (
              <Link href="/admin" className="btn-gold">
                <ShieldCheck className="h-4 w-4" />
                Admin Dashboard
              </Link>
            )}
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className="btn-outline-gold"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </section>

      {/* Tabs + Content */}
      <div className="mx-auto max-w-7xl px-6 pt-8 sm:px-8">
        <div className="flex flex-wrap gap-2 border-b border-gold/15 pb-4">
          {[
            { id: "bookings", label: `My Bookings (${bookings.length})`, icon: Calendar },
            { id: "wishlist", label: `Wishlist (${wishlistProps.length})`, icon: Heart },
            { id: "payments", label: "Payment History", icon: CreditCard },
            { id: "profile", label: "My Profile", icon: User },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as Tab)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all ${
                  tab === item.id
                    ? "bg-gold-gradient text-black shadow-gold-glow"
                    : "border border-gold/25 bg-obsidian-800 text-ivory hover:border-gold hover:text-gold-light"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* BOOKINGS TAB */}
        {tab === "bookings" && (
          <div className="mt-8 space-y-10">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-white">
                Upcoming Stays
              </h2>
              {loadingData ? (
                <p className="mt-4 text-sm text-ivory-muted">Loading...</p>
              ) : upcoming.length === 0 ? (
                <div className="luxury-card mt-4 rounded-3xl p-8 text-center">
                  <p className="text-sm text-ivory-muted">
                    You have no upcoming stays yet.
                  </p>
                  <Link href="/properties" className="btn-gold mt-4">
                    Explore Galiyat Estates
                  </Link>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
                  {upcoming.map((b) => (
                    <div
                      key={b.id}
                      className="luxury-card flex flex-col justify-between rounded-3xl p-6"
                    >
                      <div className="flex gap-4">
                        <EstateImage
                          sizes="112px"
                          src={b.propertyImage}
                          alt={b.propertyName}
                          className="h-24 w-28 shrink-0 rounded-2xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-gold">
                            {b.bookingReference}
                          </span>
                          <h3 className="truncate font-serif text-xl font-semibold text-white">
                            {b.propertyName}
                          </h3>
                          <p className="text-xs text-ivory-muted">
                            {b.checkIn} → {b.checkOut} · {b.nights} night(s) ·{" "}
                            {b.guests} guest(s)
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <span className="rounded-full border border-gold/30 bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-gold-light">
                              {b.bookingStatus}
                            </span>
                            <span className="rounded-full border border-gold/20 bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-ivory-muted">
                              Payment: {b.paymentStatus}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gold/15 pt-4">
                        <span className="font-serif text-lg font-bold text-gold-light">
                          {formatCurrency(b.totalAmount, b.currency)}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <a
                            href={`/api/bookings/${b.id}/receipt`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 px-3.5 py-1.5 text-xs font-semibold text-gold-light hover:bg-gold hover:text-black"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Receipt
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCancelBooking(b.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-red-400/35 px-3.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-950/60"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {previous.length > 0 && (
              <div>
                <h2 className="font-serif text-2xl font-semibold text-white">
                  Previous &amp; Cancelled Bookings
                </h2>
                <div className="mt-4 space-y-3">
                  {previous.map((b) => (
                    <div
                      key={b.id}
                      className="luxury-card flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {b.propertyName}{" "}
                          <span className="text-xs font-normal text-ivory-muted">
                            ({b.bookingReference})
                          </span>
                        </p>
                        <p className="text-xs text-ivory-muted">
                          {b.checkIn} → {b.checkOut} · {b.bookingStatus}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-gold-light">
                          {formatCurrency(b.totalAmount, b.currency)}
                        </span>
                        <a
                          href={`/api/bookings/${b.id}/receipt`}
                          className="text-xs font-semibold text-gold underline"
                        >
                          Receipt
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* WISHLIST TAB */}
        {tab === "wishlist" && (
          <div className="mt-8">
            {wishlistProps.length === 0 ? (
              <div className="luxury-card rounded-3xl p-10 text-center">
                <Heart className="mx-auto h-8 w-8 text-gold" />
                <p className="mt-3 text-sm text-ivory-muted">
                  No saved properties yet. Tap the heart icon on any estate to
                  build your Galiyat shortlist.
                </p>
                <Link href="/properties" className="btn-gold mt-4">
                  Browse Properties
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
                {wishlistProps.map((p) => (
                  <TiltPropertyCard key={p.id} property={p} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* PAYMENTS TAB */}
        {tab === "payments" && (
          <div className="luxury-card mt-8 overflow-x-auto rounded-3xl p-6">
            <h2 className="font-serif text-2xl font-semibold text-white">
              Payment History
            </h2>
            {bookings.length === 0 ? (
              <p className="mt-4 text-sm text-ivory-muted">
                No payment transactions recorded yet.
              </p>
            ) : (
              <table className="mt-5 w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gold/15 text-xs uppercase text-gold-light">
                    <th className="pb-3">Reference</th>
                    <th className="pb-3">Property</th>
                    <th className="pb-3">Method</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gold/10">
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td className="py-3 font-medium text-gold-light">
                        {b.bookingReference}
                      </td>
                      <td className="py-3 text-white">{b.propertyName}</td>
                      <td className="py-3 uppercase text-xs text-ivory-muted">
                        {b.paymentMethod.replaceAll("_", " ")}
                      </td>
                      <td className="py-3 font-semibold text-white">
                        {formatCurrency(b.totalAmount, b.currency)}
                      </td>
                      <td className="py-3">{b.paymentStatus}</td>
                      <td className="py-3">
                        <a
                          href={`/api/bookings/${b.id}/receipt`}
                          className="text-xs font-semibold text-gold-light underline"
                        >
                          Download
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* PROFILE TAB */}
        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="luxury-card mt-8 max-w-2xl rounded-3xl p-8"
          >
            <h2 className="font-serif text-2xl font-semibold text-white">
              Personal Information
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="input-dark"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="input-dark"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  CNIC (Optional)
                </label>
                <input
                  type="text"
                  value={cnic}
                  onChange={(e) => setCnic(e.target.value)}
                  placeholder="XXXXX-XXXXXXX-X"
                  className="input-dark"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gold-light">
                  City / Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="input-dark"
                />
              </div>
            </div>
            {profileMsg && (
              <p className="mt-4 text-xs font-semibold text-gold-light">
                {profileMsg}
              </p>
            )}
            <button type="submit" className="btn-gold mt-6">
              Save Changes
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
