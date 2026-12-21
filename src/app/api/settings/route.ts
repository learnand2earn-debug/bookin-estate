import { NextResponse } from "next/server";
import { isDemoMode, readStore, writeStore } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const store = readStore();
  return NextResponse.json({
    settings: store.settings,
    demoMode: isDemoMode(),
  });
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
  }

  try {
    const updates = await request.json();
    const store = readStore();
    store.settings = {
      ...store.settings,
      ...updates,
      socialLinks: {
        ...store.settings.socialLinks,
        ...(updates.socialLinks || {}),
      },
      paymentMethods: {
        ...store.settings.paymentMethods,
        ...(updates.paymentMethods || {}),
      },
    };
    writeStore(store);
    return NextResponse.json({ settings: store.settings });
  } catch {
    return NextResponse.json(
      { error: "Unable to save website settings." },
      { status: 500 }
    );
  }
}
