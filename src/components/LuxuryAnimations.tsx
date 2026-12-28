"use client";

import React, { useEffect } from "react";
import { motion, useMotionValue, useScroll, useSpring } from "framer-motion";

/**
 * Top golden scroll-progress ribbon that tracks reading depth smoothly.
 */
export function ScrollProgressGold() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gold-gradient shadow-gold-glow"
    />
  );
}

/**
 * Subtle golden ambient light-blobs ("bloter" / glowing golden aura orbs) for 3D depth.
 */
export function GoldenAmbientBlobs({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div className="animate-blob-pulse absolute -left-24 top-12 h-80 w-80 rounded-full bg-gold/20 blur-[120px]" />
      <div
        className="animate-blob-pulse absolute -right-24 bottom-12 h-96 w-96 rounded-full bg-gold-light/15 blur-[140px]"
        style={{ animationDelay: "3s" }}
      />
    </div>
  );
}

/**
 * Cinematic animated title reveal with golden underline draw.
 */
export function AnimatedLuxuryTitle({
  eyebrow,
  title,
  highlight,
  subtitle,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  subtitle?: string;
  align?: "left" | "center";
}) {
  const centered = align === "center";
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={centered ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}
    >
      <motion.p
        initial={{ opacity: 0, letterSpacing: "0.14em" }}
        whileInView={{ opacity: 1, letterSpacing: "0.28em" }}
        viewport={{ once: true }}
        transition={{ duration: 0.75 }}
        className="text-xs font-semibold uppercase text-gold"
      >
        {eyebrow}
      </motion.p>
      <h2 className="mt-3 font-serif text-3xl font-semibold text-white sm:text-5xl">
        {title}{" "}
        {highlight && <span className="gold-shimmer-text">{highlight}</span>}
      </h2>
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.15 }}
        className={`mt-4 h-[2px] w-20 bg-gold-gradient ${
          centered ? "mx-auto origin-center" : "origin-left"
        }`}
      />
      {subtitle && (
        <p className="mt-4 text-sm leading-relaxed text-ivory-muted sm:text-base">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

/**
 * Subtle desktop-only golden spotlight cursor aura that gives tactile luxury feedback.
 */
export function GoldenCursorGlow() {
  const x = useMotionValue(-500);
  const y = useMotionValue(-500);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const onMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const onLeave = () => x.set(-500);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [x, y]);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed -left-36 -top-36 z-30 hidden h-72 w-72 rounded-full bg-gold/[0.06] blur-3xl lg:block"
      style={{ x, y }}
    />
  );
}
