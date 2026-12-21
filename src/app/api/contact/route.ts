import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { addContactMessage, readStore, writeStore } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
  }
  const store = readStore();
  return NextResponse.json({ messages: store.contactMessages });
}

const contactSchema = z.object({
  type: z.enum(["contact", "newsletter"]).default("contact"),
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().max(30).optional(),
  subject: z.string().trim().min(2).max(160).optional(),
  message: z.string().trim().min(10).max(2000).optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`contact:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your form details." },
        { status: 400 }
      );
    }

    if (parsed.data.type === "newsletter") {
      const store = readStore();
      const email = parsed.data.email.toLowerCase();
      if (!store.newsletterSubscribers.includes(email)) {
        store.newsletterSubscribers.push(email);
        writeStore(store);
      }
      return NextResponse.json({
        message: "Subscribed to W Holdings – Galiyat Estates updates.",
      });
    }

    if (!parsed.data.name || !parsed.data.subject || !parsed.data.message) {
      return NextResponse.json(
        { error: "Name, subject, and message are required." },
        { status: 400 }
      );
    }

    const record = addContactMessage({
      id: `msg-${crypto.randomUUID()}`,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: "New",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        contactMessage: record,
        message: "Thank you for contacting W Holdings – Galiyat Estates. Our concierge team will respond shortly.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to send message right now." },
      { status: 500 }
    );
  }
}
