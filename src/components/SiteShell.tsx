"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import {
  GoldenCursorGlow,
  ScrollProgressGold,
} from "@/components/LuxuryAnimations";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return (
      <>
        <ScrollProgressGold />
        {children}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      <ScrollProgressGold />
      <GoldenCursorGlow />
      <Sidebar />
      <div className="flex min-h-screen flex-col lg:pl-[230px]">
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      <WhatsAppButton />
    </div>
  );
}
