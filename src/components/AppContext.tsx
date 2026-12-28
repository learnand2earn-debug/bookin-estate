"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { SafeUser, WebsiteSettings } from "@/types";

interface AppContextValue {
  user: SafeUser | null;
  loadingUser: boolean;
  wishlistIds: string[];
  settings: WebsiteSettings | null;
  demoMode: boolean;
  refreshUser: () => Promise<void>;
  refreshSettings: () => Promise<void>;
  toggleWishlist: (propertyId: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [demoMode, setDemoMode] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = res.ok ? await res.json() : null;
      setUser(data?.user ?? null);
      if (!data?.user) {
        setWishlistIds([]);
        return;
      }
      const wRes = await fetch("/api/wishlists", { cache: "no-store" });
      if (wRes.ok) {
        const wData = await wRes.json();
        setWishlistIds(wData.propertyIds || []);
      }
    } catch {
      setUser(null);
    } finally {
      setLoadingUser(false);
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setSettings(data.settings || null);
        setDemoMode(Boolean(data.demoMode));
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshUser();
    refreshSettings();
  }, [refreshUser, refreshSettings]);

  const toggleWishlist = useCallback(
    async (propertyId: string): Promise<{ ok: boolean; error?: string }> => {
      if (!user) {
        return { ok: false, error: "Please sign in to save properties to your wishlist." };
      }
      try {
        const res = await fetch("/api/wishlists", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ propertyId }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error };
        setWishlistIds(data.propertyIds || []);
        return { ok: true };
      } catch {
        return { ok: false, error: "Unable to update wishlist." };
      }
    },
    [user]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setWishlistIds([]);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        loadingUser,
        wishlistIds,
        settings,
        demoMode,
        refreshUser,
        refreshSettings,
        toggleWishlist,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
