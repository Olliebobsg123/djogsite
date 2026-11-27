// Emails a booking request to you using Resend (resend.com).
// Needs RESEND_API_KEY and BOOKING_EMAIL set in Vercel's Environment Variables.
// If they aren't set, the site falls back to "Copy" and "Open in email".
// Each email includes a one-tap "Add to Google Calendar" link for when you say yes.

const MONTHS = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
const pad = (n) => String(n).padStart(2, "0");
const to24 = (h, m, ap) => { let hh = +h % 12; if (ap === "pm") hh += 12; return pad(hh) + pad(+(m || 0)) + "00"; };

function calendarLink(text) {
  const d = text.match(/Date: \w+ (\d{1,2}) (\w{3}) (\d{4})/);
  const t = text.match(/Time: (\d{1,2})(?::(\d{2}))?(am|pm) to (\d{1,2})(?::(\d{2}))?(am|pm)/);
  if (!d || !t || !MONTHS[d[2]]) return "";
  const day = d[3] + pad(MONTHS[d[2]]) + pad(d[1]);
  const who = (text.match(/Party for: (.+)/)?.[1] || "").trim();
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: "DJ OG party" + (who && who !== "-" ? ": " + who : ""),
    dates: day + "T" + to24(t[1], t[2], t[3]) + "/" + day + "T" + to24(t[4], t[5], t[6]),
    ctz: "Europe/London",
    details: text.slice(0, 1200),
  });
  return "https://calendar.google.com/calendar/render?" + params.toString();
}

export async function POST(req) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.BOOKING_EMAIL;
  if (!key || !to) return Response.json({ ok: false, error: "Email sending is not set up" }, { status: 503 });

  let body;
  try { body = await req.json(); } catch { return Response.json({ ok: false }, { status: 400 }); }
  const { text, subject, contact, website } = body || {};

  if (website) return Response.json({ ok: true }); // hidden field filled in = spam bot
  if (typeof text !== "string" || !text.startsWith("Booking request for") || text.length > 8000) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const replyTo = typeof contact === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim()) ? contact.trim() : undefined;
  const link = calendarLink(text);
  const emailText = link
    ? text + "\n\n----------\nSaid yes? Add it to your DJ OG bookings calendar (choose that calendar, then Save):\n" + link
    : text;

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.FROM_EMAIL || "Bookings <onboarding@resend.dev>",
      to: [to],
      subject: String(subject || "Party booking request").slice(0, 150),
      text: emailText,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });

  return Response.json({ ok: r.ok }, { status: r.ok ? 200 : 502 });
}
