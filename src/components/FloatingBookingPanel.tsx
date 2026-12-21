"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, DoorOpen, MapPin, Search, Users } from "lucide-react";
import { getTodayISO } from "@/lib/utils";

const LOCATIONS = [
  "All",
  "Nathia Gali",
  "Ayubia",
  "Changla Gali",
  "Dunga Gali",
  "Khaira Gali",
  "Other Galiyat Locations",
];

export function FloatingBookingPanel() {
  const router = useRouter();
  const [destination, setDestination] = useState("Nathia Gali");
  const [checkIn, setCheckIn] = useState(getTodayISO(2));
  const [checkOut, setCheckOut] = useState(getTodayISO(4));
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [error, setError] = useState("");

  const handleCheckInChange = (val: string) => {
    setCheckIn(val);
    setError("");
    if (checkOut && val >= checkOut) {
      const next = new Date(val);
      next.setDate(next.getDate() + 1);
      setCheckOut(next.toISOString().split("T")[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setError("Check-out date must be after check-in date.");
      return;
    }
    const params = new URLSearchParams({
      destination,
      checkIn,
      checkOut,
      guests: String(guests),
      rooms: String(rooms),
    });
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <div className="glass-panel gold-shimmer-border w-full max-w-md rounded-3xl p-6 text-ivory sm:p-7">
      <div className="mb-5 flex items-center justify-between border-b border-gold/25 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
            Private Reservations
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-white">
            Book Your Stay
          </h2>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold shadow-gold-glow">
          <Calendar className="h-5 w-5" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-gold-light">
            <MapPin className="h-3.5 w-3.5 text-gold" />
            Select Location
          </label>
          <select
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="input-dark"
            aria-label="Select Location"
          >
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc} className="bg-black text-ivory">
                {loc === "All" ? "All Galiyat Destinations" : loc}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-gold-light">
              <Calendar className="h-3.5 w-3.5 text-gold" />
              Check-in
            </label>
            <input
              type="date"
              min={getTodayISO(0)}
              value={checkIn}
              onChange={(e) => handleCheckInChange(e.target.value)}
              className="input-dark [color-scheme:dark]"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-gold-light">
              <Calendar className="h-3.5 w-3.5 text-gold" />
              Check-out
            </label>
            <input
              type="date"
              min={checkIn || getTodayISO(1)}
              value={checkOut}
              onChange={(e) => {
                setCheckOut(e.target.value);
                setError("");
              }}
              className="input-dark [color-scheme:dark]"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-gold-light">
              <Users className="h-3.5 w-3.5 text-gold" />
              Guests
            </label>
            <select
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="input-dark"
              aria-label="Number of Guests"
            >
              {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                <option key={n} value={n} className="bg-black text-ivory">
                  {n} {n === 1 ? "Guest" : "Guests"}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-gold-light">
              <DoorOpen className="h-3.5 w-3.5 text-gold" />
              Rooms
            </label>
            <select
              value={rooms}
              onChange={(e) => setRooms(Number(e.target.value))}
              className="input-dark"
              aria-label="Number of Rooms"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n} className="bg-black text-ivory">
                  {n} {n === 1 ? "Room" : "Rooms"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <p className="rounded-lg border border-red-400/35 bg-red-950/60 px-3 py-2 text-xs text-red-200">
            {error}
          </p>
        )}

        <button type="submit" className="btn-gold mt-2 w-full py-3.5 text-sm">
          <Search className="h-4 w-4" />
          Search Availability
        </button>

        <p className="text-center text-[11px] text-ivory-muted">
          Direct estate reservations · Verified availability
        </p>
      </form>
    </div>
  );
}
