// Reads your Google Calendar and returns the dates that have something in them.
// Needs GOOGLE_CALENDAR_ICS_URL set in Vercel (the calendar's "Secret address in iCal format").
// Only dates are sent to the website, never event names or details.

export const dynamic = "force-dynamic"; // check the calendar every time the page opens

const TZ = "Europe/London";
const ymd = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const londonDate = (date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);

function parseValue(line) {
  // e.g. DTSTART;VALUE=DATE:20261128  or  DTSTART:20261128T150000Z  or  DTSTART;TZID=Europe/London:20261128T150000
  const v = line.slice(line.indexOf(":") + 1).trim();
  const m = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?/);
  if (!m) return null;
  const [, y, mo, d, hh, mi, ss, z] = m;
  if (!hh) return { day: ymd(+y, +mo, +d), allDay: true };
  if (z) return { day: londonDate(new Date(Date.UTC(+y, +mo - 1, +d, +hh, +mi, +ss))), allDay: false };
  return { day: ymd(+y, +mo, +d), allDay: false };
}

function bookedDays(ics) {
  const lines = ics.replace(/\r\n[ \t]/g, "").split(/\r?\n/); // unfold long lines
  const days = new Set();
  let ev = null;
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") ev = {};
    else if (line === "END:VEVENT") {
      if (ev?.start && ev.status !== "CANCELLED") {
        days.add(ev.start.day);
        // all-day events can cover several days; the end date isn't included
        if (ev.start.allDay && ev.end?.allDay) {
          const d = new Date(ev.start.day + "T12:00:00Z"), end = new Date(ev.end.day + "T12:00:00Z");
          for (d.setUTCDate(d.getUTCDate() + 1); d < end && days.size < 2000; d.setUTCDate(d.getUTCDate() + 1)) days.add(d.toISOString().slice(0, 10));
        }
      }
      ev = null;
    } else if (ev) {
      if (line.startsWith("DTSTART")) ev.start = parseValue(line);
      else if (line.startsWith("DTEND")) ev.end = parseValue(line);
      else if (line.startsWith("STATUS:")) ev.status = line.slice(7).trim();
    }
  }
  const today = londonDate(new Date());
  return [...days].filter((d) => d >= today).sort();
}

export async function GET() {
  const url = process.env.GOOGLE_CALENDAR_ICS_URL;
  if (!url) return Response.json({ dates: [], connected: false });
  try {
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) return Response.json({ dates: [], connected: false }, { status: 502 });
    return Response.json({ dates: bookedDays(await r.text()), connected: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ dates: [], connected: false }, { status: 502 });
  }
}

