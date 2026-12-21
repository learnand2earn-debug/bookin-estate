import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readStore, writeStore } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ propertyIds: [], properties: [] });
  }

  const store = readStore();
  const ids = store.wishlists[user.id] || [];
  const properties = store.properties.filter(
    (p) => p.isPublished && ids.includes(p.id)
  );
  return NextResponse.json({ propertyIds: ids, properties });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to save properties to your wishlist." },
      { status: 401 }
    );
  }

  try {
    const { propertyId } = (await request.json()) as { propertyId?: string };
    if (!propertyId) {
      return NextResponse.json({ error: "Property ID required." }, { status: 400 });
    }

    const store = readStore();
    const list = new Set(store.wishlists[user.id] || []);
    let saved = false;
    if (list.has(propertyId)) {
      list.delete(propertyId);
      saved = false;
    } else {
      list.add(propertyId);
      saved = true;
    }

    store.wishlists[user.id] = Array.from(list);
    writeStore(store);

    return NextResponse.json({ saved, propertyIds: store.wishlists[user.id] });
  } catch {
    return NextResponse.json(
      { error: "Unable to update wishlist." },
      { status: 500 }
    );
  }
}
