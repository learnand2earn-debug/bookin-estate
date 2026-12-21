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
  const { status } = (await request.json()) as {
    status?: "Pending" | "Approved" | "Hidden";
  };

  if (!status || !["Pending", "Approved", "Hidden"].includes(status)) {
    return NextResponse.json({ error: "Invalid review status." }, { status: 400 });
  }

  const store = readStore();
  const idx = store.reviews.findIndex((r) => r.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  store.reviews[idx].status = status;
  writeStore(store);
  return NextResponse.json({ review: store.reviews[idx] });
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
  const idx = store.reviews.findIndex((r) => r.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  store.reviews.splice(idx, 1);
  writeStore(store);
  return NextResponse.json({ success: true });
}
