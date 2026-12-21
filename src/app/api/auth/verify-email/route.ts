import { NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { token } = (await request.json()) as { token?: string };
    if (!token) {
      return NextResponse.json({ error: "Verification token is required." }, { status: 400 });
    }

    const store = readStore();
    const idx = store.users.findIndex((u) => u.verificationToken === token);
    if (idx === -1) {
      return NextResponse.json(
        { error: "Verification token is invalid or already used." },
        { status: 400 }
      );
    }

    store.users[idx].emailVerified = true;
    store.users[idx].verificationToken = undefined;
    writeStore(store);

    return NextResponse.json({
      message: "Your email address has been verified.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify email." },
      { status: 500 }
    );
  }
}
