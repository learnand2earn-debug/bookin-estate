"use client";

import { EstateImage } from "@/components/EstateImage";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, KeyRound, Lock, Mail, Phone, User } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useApp } from "@/components/AppContext";

type AuthMode = "login" | "register" | "forgot" | "reset" | "verify";

export default function AuthPage() {
  const router = useRouter();
  const { refreshUser, demoMode } = useApp();

  const [mode, setMode] = useState<AuthMode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (mode === "login") {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Sign in failed.");
          return;
        }
        await refreshUser();
        router.push(data.user?.role === "admin" ? "/admin" : "/account");
        return;
      }

      if (mode === "register") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fullName, email, phone, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Registration failed.");
          return;
        }
        await refreshUser();
        if (data.verificationToken) {
          setToken(data.verificationToken);
          setMessage(
            "Account created! In Demo Mode, your email verification token is pre-filled below so you can test verification immediately."
          );
          setMode("verify");
        } else {
          router.push("/account");
        }
        return;
      }

      if (mode === "forgot") {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Unable to send reset request.");
          return;
        }
        setMessage(data.message);
        if (data.demoResetToken) {
          setToken(data.demoResetToken);
          setMode("reset");
        }
        return;
      }

      if (mode === "reset") {
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Reset failed.");
          return;
        }
        setMessage(data.message);
        setMode("login");
        setPassword("");
        return;
      }

      if (mode === "verify") {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Verification failed.");
          return;
        }
        await refreshUser();
        setMessage(data.message);
        setTimeout(() => router.push("/account"), 900);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian py-12 text-ivory">
      <div className="luxury-card mx-auto grid max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border-gold/30 shadow-luxury lg:grid-cols-12">
        {/* Left Visual Brand Panel */}
        <div className="relative flex flex-col justify-between bg-black p-8 text-ivory lg:col-span-5 lg:p-10">
          <EstateImage
            sizes="(min-width: 1024px) 50vw, 100vw"
            src="/images/hero-changla-gali.jpg"
            alt="Galiyat forest estate"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/80 to-black/95" />

          <div className="relative z-10">
            <BrandLogo className="items-start" />
            <h1 className="mt-8 font-serif text-3xl font-semibold text-white">
              Welcome to Elevated <span className="gold-shimmer-text">Alpine Luxury</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ivory-muted">
              Manage your upcoming Galiyat stays, saved wishlist estates,
              downloadable booking receipts, and personalized guest preferences.
            </p>
          </div>

          {demoMode && (
            <div className="relative z-10 mt-8 rounded-2xl border border-gold/30 bg-black/80 p-4 text-xs">
              <p className="font-semibold uppercase tracking-wider text-gold-light">
                Quick Test Access
              </p>
              <p className="mt-1 text-ivory-muted">
                One-click sign-in credentials for Guest or Admin portal:
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setEmail("guest@wholdings-demo.local");
                    setPassword("Guest@12345");
                  }}
                  className="rounded-full border border-gold/40 bg-obsidian-800 px-3 py-1.5 font-semibold text-gold-light hover:bg-gold hover:text-black"
                >
                  Guest Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setEmail("admin@wholdings-demo.local");
                    setPassword("Admin@12345");
                  }}
                  className="rounded-full border border-gold/40 bg-obsidian-800 px-3 py-1.5 font-semibold text-gold-light hover:bg-gold hover:text-black"
                >
                  Admin Login
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Form Panel */}
        <div className="bg-obsidian-900 p-8 lg:col-span-7 lg:p-10">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-gold/15 pb-4">
            {[
              { id: "login", label: "Sign In" },
              { id: "register", label: "Create Account" },
              { id: "forgot", label: "Forgot Password" },
              { id: "verify", label: "Verify Email" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id as AuthMode);
                  setError("");
                  setMessage("");
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  mode === tab.id
                    ? "bg-gold-gradient text-black shadow-gold-glow"
                    : "text-ivory-muted hover:bg-obsidian-800 hover:text-gold-light"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-light">
                    <User className="h-3.5 w-3.5 text-gold" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    required
                    className="input-dark"
                  />
                </div>
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-light">
                    <Phone className="h-3.5 w-3.5 text-gold" />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    required
                    className="input-dark"
                  />
                </div>
              </>
            )}

            {(mode === "login" || mode === "register" || mode === "forgot") && (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-light">
                  <Mail className="h-3.5 w-3.5 text-gold" />
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="input-dark"
                />
              </div>
            )}

            {(mode === "reset" || mode === "verify") && (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-light">
                  <KeyRound className="h-3.5 w-3.5 text-gold" />
                  {mode === "reset" ? "Reset Token" : "Verification Token"}
                </label>
                <input
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste token here"
                  required
                  className="input-dark"
                />
              </div>
            )}

            {(mode === "login" || mode === "register" || mode === "reset") && (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-light">
                  <Lock className="h-3.5 w-3.5 text-gold" />
                  {mode === "reset" ? "New Password" : "Password"}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                  className="input-dark"
                />
              </div>
            )}

            {error && (
              <p className="rounded-xl border border-red-400/35 bg-red-950/60 px-4 py-3 text-xs text-red-200">
                {error}
              </p>
            )}

            {message && (
              <p className="flex items-start gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-xs text-gold-light">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{message}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-gold w-full py-3.5 text-sm"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Sign In"
                : mode === "register"
                ? "Create Account"
                : mode === "forgot"
                ? "Request Password Reset"
                : mode === "reset"
                ? "Update Password"
                : "Verify Email"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
