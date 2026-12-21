import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readStore, writeStore } from "@/lib/db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const store = readStore();
  const booking = store.bookings.find(
    (b) => b.id === id || b.bookingReference === id
  );

  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  return NextResponse.json({ booking });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const store = readStore();
  const idx = store.bookings.findIndex(
    (b) => b.id === id || b.bookingReference === id
  );
  if (idx === -1) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const booking = store.bookings[idx];
  const isOwner =
    booking.userId === user.id ||
    booking.guestEmail.toLowerCase() === user.email.toLowerCase();

  if (user.role !== "admin" && !isOwner) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const body = await request.json();

    if (user.role === "admin") {
      if (body.bookingStatus) booking.bookingStatus = body.bookingStatus;
      if (body.paymentStatus) booking.paymentStatus = body.paymentStatus;
    } else if (body.action === "cancel") {
      if (booking.bookingStatus === "Completed") {
        return NextResponse.json(
          { error: "Completed stays cannot be cancelled." },
          { status: 400 }
        );
      }
      booking.bookingStatus = "Cancelled";
    } else {
      return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
    }

    store.bookings[idx] = booking;
    writeStore(store);
    return NextResponse.json({ booking });
  } catch {
    return NextResponse.json(
      { error: "Unable to update booking." },
      { status: 500 }
    );
  }
}
