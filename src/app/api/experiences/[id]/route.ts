import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { readStore, writeStore } from "@/lib/db";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
  }

  const { id } = await context.params;
  const store = readStore();
  const idx = store.experiences.findIndex((e) => e.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Experience not found." }, { status: 404 });
  }

  const body = await request.json();
  store.experiences[idx] = { ...store.experiences[idx], ...body, id };
  writeStore(store);
  return NextResponse.json({ experience: store.experiences[idx] });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
  }

  const { id } = await context.params;
  const store = readStore();
  const idx = store.experiences.findIndex((e) => e.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Experience not found." }, { status: 404 });
  }

  store.experiences.splice(idx, 1);
  writeStore(store);
  return NextResponse.json({ success: true });
}
