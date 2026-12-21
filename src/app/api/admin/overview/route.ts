import { NextResponse } from "next/server";
import { requireAdmin, toSafeUser } from "@/lib/auth";
import { isDemoMode, readStore } from "@/lib/db";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authorization required." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format");
  const store = readStore();

  if (format === "csv") {
    const header = [
      "Reference",
      "Property",
      "Destination",
      "Guest Name",
      "Guest Email",
      "Check-In",
      "Check-Out",
      "Nights",
      "Guests",
      "Rooms",
      "Total",
      "Currency",
      "Booking Status",
      "Payment Status",
      "Created At",
    ].join(",");

    const rows = store.bookings.map((b) =>
      [
        b.bookingReference,
        `"${b.propertyName.replaceAll('"', '""')}"`,
        `"${b.destination}"`,
        `"${b.guestName.replaceAll('"', '""')}"`,
        b.guestEmail,
        b.checkIn,
        b.checkOut,
        b.nights,
        b.guests,
        b.roomsCount,
        b.totalAmount,
        b.currency,
        b.bookingStatus,
        b.paymentStatus,
        b.createdAt,
      ].join(",")
    );

    return new NextResponse([header, ...rows].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="w-holdings-bookings-report.csv"`,
      },
    });
  }

  const totalProperties = store.properties.length;
  const publishedProperties = store.properties.filter((p) => p.isPublished).length;
  const totalBookings = store.bookings.length;
  const confirmedBookings = store.bookings.filter(
    (b) => b.bookingStatus === "Confirmed"
  ).length;
  const pendingBookings = store.bookings.filter(
    (b) => b.bookingStatus === "Pending"
  ).length;
  const cancelledBookings = store.bookings.filter(
    (b) => b.bookingStatus === "Cancelled"
  ).length;

  const totalRevenue = store.bookings
    .filter((b) => b.bookingStatus !== "Cancelled")
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const paidRevenue = store.bookings
    .filter((b) => b.paymentStatus === "Paid")
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const totalInventoryRooms = store.properties.reduce(
    (sum, p) => sum + p.totalRooms,
    0
  );
  const activeBookedRooms = store.bookings
    .filter((b) => b.bookingStatus === "Confirmed" || b.bookingStatus === "Pending")
    .reduce((sum, b) => sum + b.roomsCount, 0);
  const occupancyRate =
    totalInventoryRooms > 0
      ? Math.min(100, Math.round((activeBookedRooms / totalInventoryRooms) * 100))
      : 0;

  const customers = store.users
    .filter((u) => u.role === "customer")
    .map((u) => {
      const userBookings = store.bookings.filter(
        (b) =>
          b.userId === u.id ||
          b.guestEmail.toLowerCase() === u.email.toLowerCase()
      );
      return {
        ...toSafeUser(u),
        bookingCount: userBookings.length,
        totalSpent: userBookings
          .filter((b) => b.bookingStatus !== "Cancelled")
          .reduce((s, b) => s + b.totalAmount, 0),
      };
    });

  return NextResponse.json({
    demoMode: isDemoMode(),
    currency: store.settings.currency,
    metrics: {
      totalProperties,
      publishedProperties,
      totalBookings,
      confirmedBookings,
      pendingBookings,
      cancelledBookings,
      totalRevenue,
      paidRevenue,
      occupancyRate,
      totalCustomers: customers.length,
      pendingReviews: store.reviews.filter((r) => r.status === "Pending").length,
      unreadMessages: store.contactMessages.filter((m) => m.status === "New").length,
    },
    customers,
  });
}
