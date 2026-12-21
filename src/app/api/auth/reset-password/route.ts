import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/auth";
import { readStore, writeStore } from "@/lib/db";

const schema = z.object({
  token: z.string().min(8),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const store = readStore();
    const idx = store.users.findIndex(
      (u) =>
        u.resetToken === parsed.data.token &&
        u.resetTokenExpiresAt &&
        new Date(u.resetTokenExpiresAt).getTime() > Date.now()
    );

    if (idx === -1) {
      return NextResponse.json(
        { error: "Reset token is invalid or has expired." },
        { status: 400 }
      );
    }

    store.users[idx].passwordHash = hashPassword(parsed.data.password);
    store.users[idx].resetToken = undefined;
    store.users[idx].resetTokenExpiresAt = undefined;
    writeStore(store);

    return NextResponse.json({
      message: "Password updated successfully. You may now sign in.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to reset password." },
      { status: 500 }
    );
  }
}
