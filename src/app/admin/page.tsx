"use client";

import { EstateImage } from "@/components/EstateImage";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Compass,
  Download,
  LayoutDashboard,
  LogOut,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import type {
  Booking,
  BookingStatus,
  Experience,
  PaymentStatus,
  Property,
  Review,
  WebsiteSettings,
} from "@/types";
import { BrandLogo } from "@/components/BrandLogo";
import { useApp } from "@/components/AppContext";
import { formatCurrency } from "@/lib/utils";

type AdminTab =
  | "overview"
  | "properties"
  | "bookings"
  | "customers"
  | "experiences"
  | "reviews"
  | "settings";

interface OverviewMetrics {
  totalProperties: number;
  publishedProperties: number;
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  paidRevenue: number;
  occupancyRate: number;
  totalCustomers: number;
  pendingReviews: number;
  unreadMessages: number;
}

interface CustomerSummary {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  emailVerified: boolean;
  bookingCount: number;
  totalSpent: number;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loadingUser, logout, refreshSettings } = useApp();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [metrics, setMetrics] = useState<OverviewMetrics | null>(null);
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settingsForm, setSettingsForm] = useState<WebsiteSettings | null>(null);
  const [currency, setCurrency] = useState("PKR");
  const [toast, setToast] = useState("");

  // Search filters
  const [bookingSearch, setBookingSearch] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");

  // New Property Form
  const [showAddProp, setShowAddProp] = useState(false);
  const [newProp, setNewProp] = useState({
    name: "",
    destination: "Nathia Gali",
    category: "Luxury Chalets",
    shortDescription: "",
    description: "",
    pricePerNight: 55000,
    cleaningFee: 4000,
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 2,
    totalRooms: 3,
    imageUrl: "/images/hero-nathia-gali.jpg",
    amenities: "Free WiFi, Mountain View, Heating, Hot Water, Free Parking, Fireplace",
  });

  // New Experience Form
  const [newExp, setNewExp] = useState({
    title: "",
    category: "Mountain Hiking",
    location: "Nathia Gali",
    duration: "3 Hours",
    description: "",
    imageUrl: "/images/experience-bonfire.jpg",
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadAll = useCallback(async () => {
    if (!user || user.role !== "admin") return;
    const [ov, pr, bk, ex, rv, st] = await Promise.all([
      fetch("/api/admin/overview", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/properties?all=true", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/bookings?scope=all", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/experiences?all=true", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/reviews?all=true", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/settings", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setMetrics(ov.metrics || null);
    setCustomers(ov.customers || []);
    setCurrency(ov.currency || "PKR");
    setProperties(pr.properties || []);
    setBookings(bk.bookings || []);
    setExperiences(ex.experiences || []);
    setReviews(rv.reviews || []);
    setSettingsForm(st.settings || null);
  }, [user]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (loadingUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-forest text-cream">
        Loading W Holdings Admin Suite...
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-forest px-6 text-center text-cream">
        <BrandLogo />
        <ShieldAlert className="mt-8 h-12 w-12 text-gold" />
        <h1 className="mt-4 font-serif text-3xl font-semibold text-white">
          Administrator Access Required
        </h1>
        <p className="mt-2 max-w-md text-sm text-cream/75">
          This area is protected by role-based access control. Please sign in
          with an administrator account to manage estates, bookings, and
          settings.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/auth" className="btn-gold">
            Sign In as Admin
          </Link>
          <Link href="/" className="btn-outline-gold">
            Return to Website
          </Link>
        </div>
      </div>
    );
  }

  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/properties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newProp.name,
        destination: newProp.destination,
        category: newProp.category,
        shortDescription: newProp.shortDescription,
        description: newProp.description,
        pricePerNight: Number(newProp.pricePerNight),
        cleaningFee: Number(newProp.cleaningFee),
        maxGuests: Number(newProp.maxGuests),
        bedrooms: Number(newProp.bedrooms),
        bathrooms: Number(newProp.bathrooms),
        totalRooms: Number(newProp.totalRooms),
        amenities: newProp.amenities
          .split(",")
          .map((a) => a.trim())
          .filter(Boolean),
        images: [{ url: newProp.imageUrl, alt: newProp.name }],
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setShowAddProp(false);
      setNewProp({
        ...newProp,
        name: "",
        shortDescription: "",
        description: "",
      });
      notify("Property added successfully.");
      loadAll();
    } else {
      notify(data.error || "Unable to add property.");
    }
  };

  const handleTogglePropertyField = async (
    prop: Property,
    patch: Partial<Property>
  ) => {
    const res = await fetch(`/api/properties/${prop.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      notify(`Updated ${prop.name}.`);
      loadAll();
    }
  };

  const handleDeleteProperty = async (prop: Property) => {
    const res = await fetch(`/api/properties/${prop.id}`, { method: "DELETE" });
    if (res.ok) {
      notify(`Deleted ${prop.name}.`);
      loadAll();
    }
  };

  const handleUpdateBooking = async (
    bookingId: string,
    patch: { bookingStatus?: BookingStatus; paymentStatus?: PaymentStatus }
  ) => {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      notify("Booking status updated.");
      loadAll();
    }
  };

  const handleCreateExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/experiences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newExp),
    });
    if (res.ok) {
      setNewExp({ ...newExp, title: "", description: "" });
      notify("Experience added.");
      loadAll();
    }
  };

  const handleReviewStatus = async (
    reviewId: string,
    status: "Approved" | "Hidden"
  ) => {
    const res = await fetch(`/api/reviews/${reviewId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Review marked ${status}.`);
      loadAll();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      await refreshSettings();
      notify("Website settings saved.");
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const q = bookingSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      b.bookingReference.toLowerCase().includes(q) ||
      b.guestName.toLowerCase().includes(q) ||
      b.propertyName.toLowerCase().includes(q) ||
      b.guestEmail.toLowerCase().includes(q)
    );
  });

  const filteredCustomers = customers.filter((c) => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.fullName.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    );
  });

  const navItems: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "properties", label: "Properties", icon: Building2 },
    { id: "bookings", label: "Bookings", icon: Calendar },
    { id: "customers", label: "Customers", icon: Users },
    { id: "experiences", label: "Experiences", icon: Compass },
    { id: "reviews", label: "Reviews", icon: Star },
    { id: "settings", label: "Website Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#040406] text-ivory lg:flex">
      {/* Obsidian Black & Gold Executive Sidebar */}
      <aside className="flex w-full flex-col justify-between border-b border-gold/20 bg-black p-5 lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div>
          <div className="flex items-center justify-between lg:justify-center">
            <Link href="/">
              <BrandLogo />
            </Link>
          </div>
          <p className="mt-3 text-center text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">
            Executive Admin Suite
          </p>

          <nav className="mt-6 flex flex-wrap gap-1.5 lg:flex-col">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    tab === item.id
                      ? "bg-gold/20 text-gold-light shadow-[inset_3px_0_0_0_#D9A441]"
                      : "text-cream/75 hover:bg-forest-800 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 text-gold" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 space-y-2 border-t border-gold/15 pt-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-cream/75 hover:bg-forest-800 hover:text-gold-light"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Live Site
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-950/50"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Executive Workspace */}
      <main className="flex-1 p-6 sm:p-8 lg:p-10">
        {toast && (
          <div className="mb-6 rounded-2xl border border-gold/40 bg-forest-800 px-4 py-3 text-xs font-semibold text-gold-light">
            {toast}
          </div>
        )}

        {/* OVERVIEW TAB */}
        {tab === "overview" && metrics && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold">
                  Portfolio Analytics
                </p>
                <h1 className="mt-1 font-serif text-3xl font-semibold text-white">
                  Estate Management Overview
                </h1>
              </div>
              <a
                href="/api/admin/overview?format=csv"
                className="btn-gold text-xs"
              >
                <Download className="h-4 w-4" />
                Download CSV Report
              </a>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: "Total Properties",
                  val: `${metrics.publishedProperties} / ${metrics.totalProperties}`,
                  sub: "Published Estates",
                },
                {
                  label: "Total Bookings",
                  val: String(metrics.totalBookings),
                  sub: `${metrics.confirmedBookings} Confirmed · ${metrics.pendingBookings} Pending`,
                },
                {
                  label: "Projected Revenue",
                  val: formatCurrency(metrics.totalRevenue, currency),
                  sub: `Paid: ${formatCurrency(metrics.paidRevenue, currency)}`,
                },
                {
                  label: "Occupancy Overview",
                  val: `${metrics.occupancyRate}%`,
                  sub: `${metrics.cancelledBookings} Cancelled · ${metrics.totalCustomers} Customers`,
                },
              ].map((card) => (
                <div
                  key={card.label}
                  className="rounded-3xl border border-gold/20 bg-forest p-6"
                >
                  <p className="text-xs uppercase tracking-wider text-cream/65">
                    {card.label}
                  </p>
                  <p className="mt-3 font-serif text-3xl font-semibold text-gold-light">
                    {card.val}
                  </p>
                  <p className="mt-2 text-xs text-cream/60">{card.sub}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROPERTIES TAB */}
        {tab === "properties" && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-serif text-3xl font-semibold text-white">
                Property Management ({properties.length})
              </h1>
              <button
                type="button"
                onClick={() => setShowAddProp((s) => !s)}
                className="btn-gold text-xs"
              >
                <Plus className="h-4 w-4" />
                {showAddProp ? "Close Form" : "Add New Property"}
              </button>
            </div>

            {showAddProp && (
              <form
                onSubmit={handleCreateProperty}
                className="mt-6 grid grid-cols-1 gap-4 rounded-3xl border border-gold/30 bg-forest p-6 sm:grid-cols-2"
              >
                <input
                  type="text"
                  placeholder="Property Name"
                  value={newProp.name}
                  onChange={(e) => setNewProp({ ...newProp, name: e.target.value })}
                  required
                  className="input-dark"
                />
                <select
                  value={newProp.destination}
                  onChange={(e) =>
                    setNewProp({ ...newProp, destination: e.target.value })
                  }
                  className="input-dark"
                >
                  {[
                    "Nathia Gali",
                    "Ayubia",
                    "Changla Gali",
                    "Dunga Gali",
                    "Khaira Gali",
                    "Other Galiyat Locations",
                  ].map((d) => (
                    <option key={d} value={d} className="bg-forest">
                      {d}
                    </option>
                  ))}
                </select>
                <select
                  value={newProp.category}
                  onChange={(e) =>
                    setNewProp({ ...newProp, category: e.target.value })
                  }
                  className="input-dark"
                >
                  {[
                    "Luxury Hotels",
                    "Mountain Resorts",
                    "Private Villas",
                    "Family Cottages",
                    "Luxury Chalets",
                    "Holiday Homes",
                  ].map((c) => (
                    <option key={c} value={c} className="bg-forest">
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Price Per Night"
                  value={newProp.pricePerNight}
                  onChange={(e) =>
                    setNewProp({ ...newProp, pricePerNight: Number(e.target.value) })
                  }
                  required
                  className="input-dark"
                />
                <input
                  type="number"
                  placeholder="Max Guests"
                  value={newProp.maxGuests}
                  onChange={(e) =>
                    setNewProp({ ...newProp, maxGuests: Number(e.target.value) })
                  }
                  required
                  className="input-dark"
                />
                <input
                  type="number"
                  placeholder="Total Rooms"
                  value={newProp.totalRooms}
                  onChange={(e) =>
                    setNewProp({ ...newProp, totalRooms: Number(e.target.value) })
                  }
                  required
                  className="input-dark"
                />
                <input
                  type="text"
                  placeholder="Image URL (e.g. /images/hero-nathia-gali.jpg)"
                  value={newProp.imageUrl}
                  onChange={(e) =>
                    setNewProp({ ...newProp, imageUrl: e.target.value })
                  }
                  required
                  className="input-dark sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Short description"
                  value={newProp.shortDescription}
                  onChange={(e) =>
                    setNewProp({ ...newProp, shortDescription: e.target.value })
                  }
                  required
                  className="input-dark sm:col-span-2"
                />
                <textarea
                  rows={3}
                  placeholder="Full architectural & hospitality description"
                  value={newProp.description}
                  onChange={(e) =>
                    setNewProp({ ...newProp, description: e.target.value })
                  }
                  required
                  className="input-dark sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Amenities (comma-separated)"
                  value={newProp.amenities}
                  onChange={(e) =>
                    setNewProp({ ...newProp, amenities: e.target.value })
                  }
                  className="input-dark sm:col-span-2"
                />
                <button type="submit" className="btn-gold sm:col-span-2">
                  Create Property Listing
                </button>
              </form>
            )}

            <div className="mt-6 space-y-4">
              {properties.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/15 bg-forest p-4"
                >
                  <div className="flex items-center gap-4">
                    <EstateImage
                      sizes="96px"
                      src={p.images[0]?.url || "/images/hero-nathia-gali.jpg"}
                      alt={p.name}
                      className="h-16 w-24 rounded-xl object-cover"
                    />
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-white">
                        {p.name}
                      </h3>
                      <p className="text-xs text-cream/70">
                        {p.destination} · {p.category} ·{" "}
                        {formatCurrency(p.pricePerNight, currency)}/night ·{" "}
                        {p.totalRooms} rooms
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={p.availabilityStatus}
                      onChange={(e) =>
                        handleTogglePropertyField(p, {
                          availabilityStatus: e.target.value as Property["availabilityStatus"],
                        })
                      }
                      className="input-dark w-auto py-1.5 text-xs"
                    >
                      <option value="Available" className="bg-forest">
                        Available
                      </option>
                      <option value="Limited" className="bg-forest">
                        Limited
                      </option>
                      <option value="Unavailable" className="bg-forest">
                        Unavailable
                      </option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        handleTogglePropertyField(p, { isPublished: !p.isPublished })
                      }
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        p.isPublished
                          ? "border border-gold/40 bg-gold/15 text-gold-light"
                          : "bg-white/10 text-ivory-muted"
                      }`}
                    >
                      {p.isPublished ? "Published" : "Draft"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProperty(p)}
                      aria-label={`Delete ${p.name}`}
                      className="rounded-full border border-red-400/30 p-2 text-red-300 hover:bg-red-950"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {tab === "bookings" && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-serif text-3xl font-semibold text-white">
                Booking Management ({filteredBookings.length})
              </h1>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-cream/45" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search reference or guest..."
                    className="input-dark pl-9 text-xs"
                  />
                </div>
                <a
                  href="/api/admin/overview?format=csv"
                  className="btn-outline-gold py-2 text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  CSV
                </a>
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <p className="mt-8 rounded-2xl border border-gold/15 bg-forest p-8 text-center text-sm text-cream/70">
                No bookings found yet. Reservations made via the Booking page
                will appear here immediately.
              </p>
            ) : (
              <div className="mt-6 space-y-4">
                {filteredBookings.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/15 bg-forest p-5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-gold-light">
                        {b.bookingReference} · {b.propertyName}
                      </p>
                      <p className="mt-1 text-sm font-medium text-white">
                        {b.guestName} ({b.guestEmail} · {b.guestPhone})
                      </p>
                      <p className="text-xs text-cream/65">
                        {b.checkIn} → {b.checkOut} · {b.nights} night(s) ·{" "}
                        {b.guests} guests ·{" "}
                        <strong className="text-gold-light">
                          {formatCurrency(b.totalAmount, b.currency)}
                        </strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={b.bookingStatus}
                        onChange={(e) =>
                          handleUpdateBooking(b.id, {
                            bookingStatus: e.target.value as BookingStatus,
                          })
                        }
                        className="input-dark w-auto py-1.5 text-xs"
                      >
                        {["Pending", "Confirmed", "Cancelled", "Completed"].map(
                          (st) => (
                            <option key={st} value={st} className="bg-forest">
                              Booking: {st}
                            </option>
                          )
                        )}
                      </select>
                      <select
                        value={b.paymentStatus}
                        onChange={(e) =>
                          handleUpdateBooking(b.id, {
                            paymentStatus: e.target.value as PaymentStatus,
                          })
                        }
                        className="input-dark w-auto py-1.5 text-xs"
                      >
                        {["Unpaid", "Pending", "Paid", "Refunded", "Failed"].map(
                          (st) => (
                            <option key={st} value={st} className="bg-forest">
                              Payment: {st}
                            </option>
                          )
                        )}
                      </select>
                      <a
                        href={`/api/bookings/${b.id}/receipt`}
                        className="rounded-full border border-gold/30 px-3 py-1.5 text-xs text-gold-light hover:bg-gold hover:text-forest"
                      >
                        Receipt
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CUSTOMERS TAB */}
        {tab === "customers" && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-serif text-3xl font-semibold text-white">
                Customer Directory ({filteredCustomers.length})
              </h1>
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search customer..."
                className="input-dark max-w-xs text-xs"
              />
            </div>

            <div className="mt-6 overflow-x-auto rounded-3xl border border-gold/15 bg-forest p-6">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gold/15 text-xs uppercase text-gold-light">
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Phone</th>
                    <th className="pb-3">Bookings</th>
                    <th className="pb-3">Total Spend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gold/10">
                  {filteredCustomers.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 font-medium text-white">{c.fullName}</td>
                      <td className="py-3 text-cream/80">{c.email}</td>
                      <td className="py-3 text-cream/70">{c.phone}</td>
                      <td className="py-3">{c.bookingCount}</td>
                      <td className="py-3 text-gold-light">
                        {formatCurrency(c.totalSpent, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* EXPERIENCES TAB */}
        {tab === "experiences" && (
          <div>
            <h1 className="font-serif text-3xl font-semibold text-white">
              Experiences Management
            </h1>
            <form
              onSubmit={handleCreateExperience}
              className="mt-6 grid grid-cols-1 gap-4 rounded-3xl border border-gold/25 bg-forest p-6 sm:grid-cols-2"
            >
              <input
                type="text"
                placeholder="Experience Title"
                value={newExp.title}
                onChange={(e) => setNewExp({ ...newExp, title: e.target.value })}
                required
                className="input-dark"
              />
              <input
                type="text"
                placeholder="Category (e.g. Bonfire Experiences)"
                value={newExp.category}
                onChange={(e) =>
                  setNewExp({ ...newExp, category: e.target.value })
                }
                required
                className="input-dark"
              />
              <input
                type="text"
                placeholder="Location"
                value={newExp.location}
                onChange={(e) =>
                  setNewExp({ ...newExp, location: e.target.value })
                }
                required
                className="input-dark"
              />
              <input
                type="text"
                placeholder="Duration"
                value={newExp.duration}
                onChange={(e) =>
                  setNewExp({ ...newExp, duration: e.target.value })
                }
                required
                className="input-dark"
              />
              <textarea
                rows={2}
                placeholder="Description"
                value={newExp.description}
                onChange={(e) =>
                  setNewExp({ ...newExp, description: e.target.value })
                }
                required
                className="input-dark sm:col-span-2"
              />
              <button type="submit" className="btn-gold sm:col-span-2">
                Add Galiyat Experience
              </button>
            </form>

            <div className="mt-6 space-y-3">
              {experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/15 bg-forest p-4"
                >
                  <div>
                    <h3 className="font-serif text-lg text-white">{exp.title}</h3>
                    <p className="text-xs text-cream/70">
                      {exp.category} · {exp.location} · {exp.duration}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/experiences/${exp.id}`, {
                        method: "DELETE",
                      });
                      notify("Experience removed.");
                      loadAll();
                    }}
                    className="rounded-full border border-red-400/30 p-2 text-red-300 hover:bg-red-950"
                    aria-label="Delete experience"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* REVIEWS TAB */}
        {tab === "reviews" && (
          <div>
            <h1 className="font-serif text-3xl font-semibold text-white">
              Review Moderation ({reviews.length})
            </h1>
            {reviews.length === 0 ? (
              <p className="mt-6 rounded-2xl border border-gold/15 bg-forest p-8 text-center text-sm text-cream/70">
                No guest reviews submitted yet. Approved reviews automatically
                calculate verified star ratings on property cards.
              </p>
            ) : (
              <div className="mt-6 space-y-4">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-gold/15 bg-forest p-5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-gold-light">
                        {r.propertyName} · {r.rating} ★ · Status: {r.status}
                      </p>
                      <p className="mt-1 text-sm font-medium text-white">
                        {r.authorName}
                      </p>
                      <p className="mt-2 text-sm text-cream/80">{r.comment}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleReviewStatus(r.id, "Approved")}
                        className="rounded-full bg-gold-gradient px-3.5 py-1.5 text-xs font-semibold text-black hover:shadow-gold-glow"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewStatus(r.id, "Hidden")}
                        className="rounded-full border border-gold/30 px-3.5 py-1.5 text-xs font-semibold text-cream hover:bg-forest-800"
                      >
                        Hide
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SETTINGS TAB */}
        {tab === "settings" && settingsForm && (
          <form onSubmit={handleSaveSettings} className="max-w-3xl space-y-5">
            <h1 className="font-serif text-3xl font-semibold text-white">
              Website &amp; Hospitality Settings
            </h1>
            <div className="grid grid-cols-1 gap-4 rounded-3xl border border-gold/20 bg-forest p-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs uppercase text-gold-light">
                  Website Brand Name
                </label>
                <input
                  type="text"
                  value={settingsForm.brandName}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, brandName: e.target.value })
                  }
                  className="input-dark"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase text-gold-light">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={settingsForm.contactEmail}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      contactEmail: e.target.value,
                    })
                  }
                  className="input-dark"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase text-gold-light">
                  Contact Phone
                </label>
                <input
                  type="text"
                  value={settingsForm.contactPhone}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      contactPhone: e.target.value,
                    })
                  }
                  className="input-dark"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase text-gold-light">
                  WhatsApp Number (Digits Only)
                </label>
                <input
                  type="text"
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      whatsappNumber: e.target.value,
                    })
                  }
                  className="input-dark"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase text-gold-light">
                  Currency &amp; Default Tax %
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settingsForm.currency}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, currency: e.target.value })
                    }
                    className="input-dark w-28"
                  />
                  <input
                    type="number"
                    value={settingsForm.defaultTaxPercent}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        defaultTaxPercent: Number(e.target.value),
                      })
                    }
                    className="input-dark"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs uppercase text-gold-light">
                  Office Address
                </label>
                <input
                  type="text"
                  value={settingsForm.officeAddress}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      officeAddress: e.target.value,
                    })
                  }
                  className="input-dark"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs uppercase text-gold-light">
                  Booking Policy
                </label>
                <textarea
                  rows={2}
                  value={settingsForm.bookingPolicy}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      bookingPolicy: e.target.value,
                    })
                  }
                  className="input-dark"
                />
              </div>
            </div>
            <button type="submit" className="btn-gold">
              Save Website Settings
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
