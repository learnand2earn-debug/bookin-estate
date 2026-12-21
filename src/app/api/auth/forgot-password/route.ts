import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { isDemoMode, readStore, writeStore } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().trim().email(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`forgot:${ip}`, 8, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many reset requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }

    const store = readStore();
    const idx = store.users.findIndex(
      (u) => u.email.toLowerCase() === parsed.data.email.toLowerCase()
    );

    let demoResetToken: string | undefined;
    if (idx !== -1) {
      const token = crypto.randomBytes(20).toString("hex");
      store.users[idx].resetToken = token;
      store.users[idx].resetTokenExpiresAt = new Date(
        Date.now() + 1000 * 60 * 30
      ).toISOString();
      writeStore(store);
      if (isDemoMode()) {
        demoResetToken = token;
      }
    }

    return NextResponse.json({
      message:
        "If an account exists for that email, a password reset link has been generated.",
      demoResetToken,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process request." },
      { status: 500 }
    );
  }
}
