import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  return (
    <div className={cn("inline-flex flex-col items-center select-none", className)}>
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-xl transition-transform duration-300 hover:scale-105",
          compact ? "h-9 w-[52px]" : "h-12 w-[72px]"
        )}
      >
        <img
          src="/images/w-holdings-logo.png"
          alt="W Holdings – Galiyat Estates Logo"
          className="h-full w-full object-contain drop-shadow-[0_4px_14px_rgba(212,175,55,0.28)]"
        />
      </div>

      {!compact && (
        <div className="mt-2.5 text-center leading-tight">
          <div className="gold-shimmer-text font-serif text-[14px] font-semibold tracking-[0.28em]">
            W HOLDINGS
          </div>
          <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.32em] text-ivory-muted">
            Galiyat Estates
          </div>
        </div>
      )}
    </div>
  );
}
