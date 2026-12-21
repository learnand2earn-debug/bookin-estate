import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, toSafeUser } from "@/lib/auth";
import { readStore, writeStore } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(30),
  cnic: z.string().trim().max(30).optional(),
  address: z.string().trim().max(250).optional(),
});

export async function PATCH(request: Request) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile data." },
        { status: 400 }
      );
    }

    const store = readStore();
    const idx = store.users.findIndex((u) => u.id === current.id);
    if (idx === -1) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    store.users[idx] = {
      ...store.users[idx],
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      cnic: parsed.data.cnic || "",
      address: parsed.data.address || "",
    };
    writeStore(store);

    return NextResponse.json({ user: toSafeUser(store.users[idx]) });
  } catch {
    return NextResponse.json(
      { error: "Unable to update profile." },
      { status: 500 }
    );
  }
}
