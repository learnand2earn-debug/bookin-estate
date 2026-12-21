import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { readStore, writeStore } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "true";
  const store = readStore();

  let includeAll = false;
  if (all) {
    includeAll = Boolean(await requireAdmin());
  }

  const experiences = store.experiences.filter((e) =>
    includeAll ? true : e.isPublished
  );
  return NextResponse.json({ experiences });
}

const schema = z.object({
  title: z.string().trim().min(3).max(120),
  category: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  duration: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(800),
  imageUrl: z.string().trim().min(1),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid experience data." },
        { status: 400 }
      );
    }

    const store = readStore();
    const exp = {
      id: `exp-${crypto.randomUUID()}`,
      ...parsed.data,
    };
    store.experiences.unshift(exp);
    writeStore(store);

    return NextResponse.json({ experience: exp }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create experience." },
      { status: 500 }
    );
  }
}
