"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { useApp } from "@/components/AppContext";

export function WhatsAppButton() {
  const { settings } = useApp();
  const number = (settings?.whatsappNumber || "923000000000").replace(/\D/g, "");
  const href = `https://wa.me/${number}?text=${encodeURIComponent(
    "Hello W Holdings – Galiyat Estates, I would like to inquire about a luxury stay."
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full border border-gold/55 bg-black/90 px-4 py-3 text-sm font-semibold text-gold-light shadow-gold-glow backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:bg-gold hover:text-black hover:shadow-gold-intense"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp Concierge</span>
    </a>
  );
}
