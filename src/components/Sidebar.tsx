"use client";

import { EstateImage } from "@/components/EstateImage";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  Compass,
  Home,
  Image as ImageIcon,
  Info,
  Instagram,
  Facebook,
  Youtube,
  LayoutDashboard,
  LogIn,
  Menu,
  Phone,
  Play,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "@/components/BrandLogo";
import { useApp } from "@/components/AppContext";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/properties", label: "Our Properties", icon: Building2 },
  { href: "/about", label: "About Us", icon: Info },
  { href: "/experiences", label: "Experiences", icon: Compass },
  { href: "/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/contact", label: "Contact Us", icon: Phone },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, settings } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#050507] text-ivory">
      {/* Top: Metallic Gold Brand Logo */}
      <div>
        <div className="flex items-center justify-between border-b border-gold/15 px-5 py-6 lg:justify-center">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="transition-transform duration-300 hover:scale-[1.03]"
          >
            <BrandLogo />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 text-ivory/70 hover:bg-obsidian-800 hover:text-gold lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-4 space-y-1 px-3" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={item.href === "/properties" ? null : false}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-300",
                  active
                    ? "bg-gradient-to-r from-gold/20 via-gold/10 to-transparent text-gold-light shadow-[inset_3px_0_0_0_#D4AF37]"
                    : "text-ivory/70 hover:bg-obsidian-800/90 hover:text-white"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 transition-colors",
                    active ? "text-gold" : "text-ivory/45 group-hover:text-gold"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="my-3 border-t border-gold/15" />

          {user ? (
            <>
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                  isActive("/account")
                    ? "bg-gold/20 text-gold-light shadow-[inset_3px_0_0_0_#D4AF37]"
                    : "text-ivory/80 hover:bg-obsidian-800 hover:text-white"
                )}
              >
                <User className="h-4 w-4 text-gold" />
                <span className="truncate">
                  {user.fullName.split(" ")[0]}&apos;s Account
                </span>
              </Link>
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                    isActive("/admin")
                      ? "bg-gold/25 text-gold-light shadow-[inset_3px_0_0_0_#D4AF37]"
                      : "text-gold hover:bg-obsidian-800 hover:text-gold-light"
                  )}
                >
                  <ShieldCheck className="h-4 w-4 text-gold" />
                  <span>Admin Panel</span>
                </Link>
              )}
            </>
          ) : (
            <Link
              href="/auth"
              prefetch={false}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "group flex items-center gap-3 rounded-xl border border-gold/35 bg-obsidian-900 px-3.5 py-2.5 text-sm font-medium text-gold-light transition-all hover:border-gold hover:bg-gold hover:text-black",
                isActive("/auth") && "bg-gold text-black"
              )}
            >
              <LogIn className="h-4 w-4" />
              <span>Login / Sign Up</span>
            </Link>
          )}
        </nav>
      </div>

      {/* Bottom: Real Architectural Photo Showcase Card + Socials */}
      <div className="px-4 pb-5 pt-4">
        <div className="group relative overflow-hidden rounded-2xl border border-gold/25 bg-obsidian-900">
          <div className="relative h-24 w-full overflow-hidden">
            <EstateImage
              sizes="206px"
              src="/images/hero-changla-gali.jpg"
              alt="Discover Galiyat Estates"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
            <div className="absolute bottom-2 left-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                Discover Galiyat
              </p>
            </div>
          </div>
          <div className="p-3">
            <p className="text-[11px] leading-relaxed text-ivory-muted">
              Private mountain sanctuaries above the pine clouds.
            </p>
            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold/45 bg-black/75 px-3 py-2 text-xs font-semibold text-gold-light transition-all hover:bg-gold hover:text-black hover:shadow-gold-glow"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Watch Film
            </button>
          </div>
        </div>

        {/* Social Icons */}
        <div className="mt-4 flex items-center justify-center gap-3">
          <a
            href={settings?.socialLinks.instagram || "https://instagram.com"}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/25 text-ivory/70 transition-all hover:border-gold hover:bg-gold hover:text-black"
          >
            <Instagram className="h-3.5 w-3.5" />
          </a>
          <a
            href={settings?.socialLinks.facebook || "https://facebook.com"}
            target="_blank"
            rel="noreferrer"
            aria-label="Facebook"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/25 text-ivory/70 transition-all hover:border-gold hover:bg-gold hover:text-black"
          >
            <Facebook className="h-3.5 w-3.5" />
          </a>
          <a
            href={settings?.socialLinks.youtube || "https://youtube.com"}
            target="_blank"
            rel="noreferrer"
            aria-label="YouTube"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/25 text-ivory/70 transition-all hover:border-gold hover:bg-gold hover:text-black"
          >
            <Youtube className="h-3.5 w-3.5" />
          </a>
          {user?.role === "admin" && (
            <Link
              href="/admin"
              aria-label="Admin Portal"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/35 text-gold transition-all hover:bg-gold hover:text-black"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Vertical Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[230px] border-r border-gold/15 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-gold/15 bg-black/95 px-4 py-3 text-ivory backdrop-blur-md lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandLogo compact />
          <div>
            <div className="font-serif text-sm font-semibold tracking-[0.2em] text-gold-light">
              W HOLDINGS
            </div>
            <div className="text-[9px] uppercase tracking-[0.25em] text-ivory-muted">
              Galiyat Estates
            </div>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/properties"
            className="rounded-full bg-gold-gradient px-3.5 py-1.5 text-xs font-semibold text-black"
          >
            Book
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-gold/30 p-2 text-gold-light"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 w-[265px] border-r border-gold/25 shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Cinematic Showcase Modal */}
      <AnimatePresence>
        {videoOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setVideoOpen(false)}
              className="fixed inset-0 bg-black/85 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative z-10 w-full max-w-3xl overflow-hidden rounded-3xl border border-gold/35 bg-obsidian-900 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-gold/20 px-6 py-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
                    Cinematic Showcase
                  </p>
                  <h3 className="font-serif text-xl text-white">
                    W Holdings – Galiyat Estates
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setVideoOpen(false)}
                  className="rounded-full border border-gold/30 p-2 text-ivory hover:bg-gold hover:text-black"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="relative aspect-video overflow-hidden bg-black">
                <EstateImage
                  sizes="640px"
                  src="/images/hero-nathia-gali.jpg"
                  alt="Galiyat mountain estates preview"
                  className="h-full w-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-ivory">
                  <p className="font-serif text-2xl text-gold-light">
                    Where Himalayan Pines Meet Timeless Gold Luxury
                  </p>
                  <p className="mt-2 max-w-xl text-sm text-ivory/80">
                    Explore Nathia Gali, Ayubia, Changla Gali, and Dunga Gali
                    through our private collection of mountain resorts, villas,
                    and alpine chalets.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link
                      href="/properties"
                      onClick={() => setVideoOpen(false)}
                      className="btn-gold"
                    >
                      Explore Properties
                    </Link>
                    <Link
                      href="/experiences"
                      onClick={() => setVideoOpen(false)}
                      className="btn-outline-gold"
                    >
                      View Experiences
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
