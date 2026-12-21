import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { readStore, writeStore, getUserByEmail, isDemoMode } from "@/lib/db";
import { createSession, hashPassword, toSafeUser } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().min(7, "Phone number is required").max(30),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { fullName, email, phone, password } = parsed.data;
    if (getUserByEmail(email)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const verificationToken = crypto.randomBytes(24).toString("hex");
    const newUser = {
      id: `user-${crypto.randomUUID()}`,
      email: email.toLowerCase(),
      passwordHash: hashPassword(password),
      role: "customer" as const,
      fullName,
      phone,
      emailVerified: false,
      verificationToken,
      createdAt: new Date().toISOString(),
    };

    const store = readStore();
    store.users.push(newUser);
    writeStore(store);

    await createSession(newUser);

    return NextResponse.json(
      {
        user: toSafeUser(newUser),
        demoMode: isDemoMode(),
        // In demo mode without SMTP configured, return the verification token so the user can test email verification
        verificationToken: isDemoMode() ? verificationToken : undefined,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to complete registration." },
      { status: 500 }
    );
  }
}
