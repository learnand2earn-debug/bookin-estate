import React from "react";
import { getPublicSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Policies & Terms",
  description:
    "Privacy Policy, Terms & Conditions, and Cancellation Policy for W Holdings – Galiyat Estates.",
};

export default function PoliciesPage() {
  const settings = getPublicSettings();

  return (
    <div className="min-h-screen bg-cream pb-24">
      <section className="bg-forest py-16 text-white">
        <div className="mx-auto max-w-4xl px-6 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">
            Guest Information
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold">
            Policies &amp; Terms
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-10 px-6 pt-12 sm:px-8">
        <section
          id="cancellation"
          className="luxury-card rounded-3xl p-8"
        >
          <h2 className="font-serif text-2xl font-semibold text-gold-light">
            Cancellation &amp; Booking Policy
          </h2>
          <p className="mt-4 text-sm leading-7 text-ivory/80">
            {settings.bookingPolicy}
          </p>
          <p className="mt-3 text-sm leading-7 text-ivory/80">
            {settings.cancellationPolicy}
          </p>
        </section>

        <section
          id="privacy"
          className="luxury-card rounded-3xl p-8"
        >
          <h2 className="font-serif text-2xl font-semibold text-gold-light">
            Privacy Policy
          </h2>
          <p className="mt-4 text-sm leading-7 text-ivory/80">
            We collect only the guest details necessary to process reservations,
            verify identity when required by local hospitality regulations, and
            communicate booking updates. Guest personal information is never
            exposed publicly or sold to third parties.
          </p>
        </section>

        <section
          id="terms"
          className="luxury-card rounded-3xl p-8"
        >
          <h2 className="font-serif text-2xl font-semibold text-gold-light">
            Terms &amp; Conditions
          </h2>
          <p className="mt-4 text-sm leading-7 text-ivory/80">
            All reservations are subject to server-side availability
            verification and applicable local taxes. Guests agree to follow each
            property&apos;s published house rules and check-in/check-out
            schedules.
          </p>
        </section>
      </div>
    </div>
  );
}
