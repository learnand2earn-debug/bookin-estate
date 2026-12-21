import { NextResponse } from "next/server";
import { readStore } from "@/lib/db";
import { formatCurrency } from "@/lib/utils";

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

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Reservation Receipt — ${booking.bookingReference}</title>
<style>
  body { font-family: Georgia, serif; background: #070709; color: #F5F0E4; padding: 40px; }
  .card { max-width: 720px; margin: 0 auto; background: #101015; border: 1px solid #D4AF37; border-radius: 16px; overflow: hidden; }
  .header { background: #040406; color: #F5F0E4; padding: 32px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(212,175,55,0.3); }
  .brand { font-size: 20px; letter-spacing: 0.14em; color: #D4AF37; font-weight: bold; }
  .sub { font-size: 12px; opacity: 0.8; font-family: sans-serif; margin-top: 4px; }
  .body { padding: 32px; font-family: system-ui, sans-serif; }
  .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #1A1A22; color: #F5D98B; border: 1px solid #D4AF37; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; }
  td { padding: 10px 0; border-bottom: 1px solid rgba(212,175,55,0.15); font-size: 14px; }
  td.val { text-align: right; font-weight: 600; color: #fff; }
  .total td { font-size: 16px; color: #F5D98B; border-top: 2px solid #D4AF37; border-bottom: none; padding-top: 14px; }
  .footer { padding: 20px 32px; background: #040406; font-size: 12px; color: #9E9789; font-family: sans-serif; border-top: 1px solid rgba(212,175,55,0.15); }
</style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div>
        <div class="brand">W HOLDINGS – GALIYAT ESTATES</div>
        <div class="sub">Reservation Summary &amp; Receipt</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:12px;opacity:.75;font-family:sans-serif">Booking Reference</div>
        <div style="font-size:18px;color:#F3C66E;font-weight:bold">${booking.bookingReference}</div>
      </div>
    </div>
    <div class="body">
      <h2 style="margin:0 0 8px 0;font-family:Georgia,serif;color:#fff">${booking.propertyName}</h2>
      <div style="margin-bottom:16px;color:#5A665F">${booking.destination}, Galiyat, Pakistan</div>
      <div>
        <span class="badge">Booking: ${booking.bookingStatus}</span>
        <span class="badge" style="margin-left:8px">Payment: ${booking.paymentStatus}</span>
      </div>
      <table>
        <tr><td>Primary Guest</td><td class="val">${booking.guestName}</td></tr>
        <tr><td>Email</td><td class="val">${booking.guestEmail}</td></tr>
        <tr><td>Phone</td><td class="val">${booking.guestPhone}</td></tr>
        <tr><td>Check-in</td><td class="val">${booking.checkIn}</td></tr>
        <tr><td>Check-out</td><td class="val">${booking.checkOut}</td></tr>
        <tr><td>Duration &amp; Guests</td><td class="val">${booking.nights} night(s) · ${booking.guests} guest(s) · ${booking.roomsCount} room(s)</td></tr>
        <tr><td>Payment Method</td><td class="val">${booking.paymentMethod.replaceAll("_", " ").toUpperCase()}</td></tr>
        <tr><td>Accommodation Subtotal</td><td class="val">${formatCurrency(booking.subtotal, booking.currency)}</td></tr>
        <tr><td>Cleaning / Service Fee</td><td class="val">${formatCurrency(booking.cleaningFee, booking.currency)}</td></tr>
        <tr><td>Taxes</td><td class="val">${formatCurrency(booking.taxAmount, booking.currency)}</td></tr>
        <tr class="total"><td>Total Amount</td><td class="val">${formatCurrency(booking.totalAmount, booking.currency)}</td></tr>
      </table>
    </div>
    <div class="footer">
      ${store.settings.officeAddress} · ${store.settings.contactEmail} · ${store.settings.contactPhone}
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="receipt-${booking.bookingReference}.html"`,
    },
  });
}
