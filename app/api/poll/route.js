// Emails each poll answer to you using Resend.
// Uses the same RESEND_API_KEY and BOOKING_EMAIL as booking requests.

const ANSWERS = ["Quick and easy", "It was OK", "Too long or confusing"];

export async function POST(req) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.BOOKING_EMAIL;
  if (!key || !to) return Response.json({ ok: false, error: "Email sending is not set up" }, { status: 503 });

  let body;
  try { body = await req.json(); } catch { return Response.json({ ok: false }, { status: 400 }); }
  const { version, answer, comment, website } = body || {};

  if (website) return Response.json({ ok: true }); // hidden field filled in = spam bot
  if (!ANSWERS.includes(answer) || !["full", "simple"].includes(version)) return Response.json({ ok: false }, { status: 400 });

  const note = typeof comment === "string" ? comment.trim().slice(0, 300) : "";
  const label = version === "simple" ? "Simple version (/simple)" : "Full version (home page)";

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.FROM_EMAIL || "Bookings <onboarding@resend.dev>",
      to: [to],
      subject: `Poll: ${answer} (${version === "simple" ? "simple" : "full"} version)`,
      text: `New poll answer\n\nVersion: ${label}\nAnswer: ${answer}\nComment: ${note || "-"}\n`,
    }),
  });

  return Response.json({ ok: r.ok }, { status: r.ok ? 200 : 502 });
}
