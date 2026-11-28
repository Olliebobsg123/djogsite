"use client";
import { useEffect, useMemo, useState } from "react";
import CONFIG from "../site.config";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const gbp = (n) => "£" + Math.round(n).toLocaleString("en-GB");
const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const clock = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); const h12 = ((hh + 11) % 12) + 1; return h12 + (mm ? ":" + String(mm).padStart(2, "0") : "") + (hh >= 12 ? "pm" : "am"); };
const lenTxt = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return [hh ? hh + (hh === 1 ? " hour" : " hours") : "", mm ? mm + " mins" : ""].filter(Boolean).join(" "); };
const toDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const pretty = (s) => { const dt = toDate(s); return (dt.getDay() === 6 ? "Saturday" : "Sunday") + " " + dt.getDate() + " " + MONTHS[dt.getMonth()] + " " + dt.getFullYear(); };
const key = (t, a) => (t + "|" + a).toLowerCase();
const okLink = (l) => (/^https:\/\/open\.spotify\.com\//.test(l || "") ? l : "");
const songName = (s) => s.t + (s.a ? " - " + s.a : "");
const guestTxt = (g) => (g[1] == null ? g[0] + "+ guests" : g[0] <= 1 ? "Up to " + g[1] + " guests" : g[0] + " to " + g[1] + " guests");
const fits = (p, n) => !n || (n >= p.guests[0] && (p.guests[1] == null || n <= p.guests[1]));
const spotifySearch = (q) => (q.trim() ? "https://open.spotify.com/search/" + encodeURIComponent(q.trim()) : "https://open.spotify.com/search");

function weekendList() {
  const out = [], d = new Date();
  d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + 1);
  while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
  for (let i = 0; i < CONFIG.weeksAhead; i++) {
    const sat = new Date(d), sun = new Date(d); sun.setDate(sun.getDate() + 1);
    out.push([sat, sun]); d.setDate(d.getDate() + 7);
  }
  return out;
}

const library = (() => { const seen = new Set(); return CONFIG.songs.filter((s) => { const k = key(s[0], s[1]); if (seen.has(k)) return false; seen.add(k); return true; }); })();

export default function Booker() {
  const [pk, setPk] = useState("silver");
  const [date, setDate] = useState("");
  const [start, setStart] = useState(15);
  const [len, setLen] = useState(CONFIG.defaultLength);
  const [add, setAdd] = useState([]);
  const [col, setCol] = useState("Pink");
  const [sty, setSty] = useState(["Chart pop"]);
  const [clean, setClean] = useState(true);
  const [songs, setSongs] = useState([]);
  const [moments, setMoments] = useState({});
  const [sq, setSq] = useState("");
  const [sf, setSf] = useState("All");
  const [own, setOwn] = useState({ t: "", a: "", l: "" });
  const [f, setF] = useState({ for: "", guests: "", venue: "At home (indoors)", area: "", name: "", contact: "", notes: "", website: "" });
  const [weekends, setWeekends] = useState([]);
  const [taken, setTaken] = useState(CONFIG.booked);
  const [err, setErr] = useState("");
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [copyMsg, setCopyMsg] = useState("");

  useEffect(() => {
    setWeekends(weekendList());
    const p = new URLSearchParams(window.location.search).get("package");
    const found = CONFIG.packages.find((x) => x.id === p);
    if (found) setPk(found.id);
    fetch("/api/booked").then((r) => r.json()).then((j) => {
      if (Array.isArray(j.dates)) setTaken([...new Set([...CONFIG.booked, ...j.dates])]);
    }).catch(() => {});
  }, []);
  useEffect(() => { if (date && taken.includes(date)) setDate(""); }, [taken, date]);

  const p = CONFIG.packages.find((x) => x.id === pk) || CONFIG.packages[0];
  const day = date && toDate(date).getDay() === 0 ? "sun" : "sat";
  const end = CONFIG.latestEnd[day];

  const starts = useMemo(() => { const a = []; for (let h = CONFIG.earliestStart; h + CONFIG.minLength <= end; h += 0.5) a.push(h); return a; }, [end]);
  const st = starts.includes(start) ? start : starts.includes(15) ? 15 : starts[0];
  const maxLen = Math.max(CONFIG.minLength, Math.min(CONFIG.maxHours, end - st));
  const lens = []; for (let l = CONFIG.minLength; l <= maxLen + 1e-9; l += 0.5) lens.push(l);
  const ln = Math.min(Math.max(len, CONFIG.minLength), lens[lens.length - 1]);
  const extrasPicked = add.filter((id) => !CONFIG.addons.find((a) => a.id === id)?.included.includes(pk));

  const quote = useMemo(() => {
    const lines = [[p.name + ": " + lenTxt(ln) + " at " + gbp(p.rate) + " an hour", ln * p.rate]];
    for (const id of extrasPicked) { const a = CONFIG.addons.find((x) => x.id === id); if (a) lines.push([a.name, a.price]); }
    let total = lines.reduce((t, l) => t + l[1], 0);
    if (total < CONFIG.minimumCharge) { lines.push(["Minimum booking price", CONFIG.minimumCharge - total]); total = CONFIG.minimumCharge; }
    return { lines, total, dep: Math.ceil((total * CONFIG.depositPercent) / 100 / 5) * 5 };
  }, [p, ln, extrasPicked]);

  const choosePk = (id) => setPk(id);
  const guestN = parseInt(f.guests, 10) || 0;
  const setGuests = (v) => {
    setF({ ...f, guests: v });
    const n = parseInt(v, 10) || 0;
    const match = CONFIG.packages.find((x) => fits(x, n));
    if (n && match) setPk(match.id);
  };
  const toggle = (list, setList, v) => setList(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const findPick = (t, a) => songs.find((s) => key(s.t, s.a) === key(t, a));
  const pick = (t, a, list, link) => {
    const ex = findPick(t, a);
    let next;
    if (ex && ex.list === list) next = songs.filter((s) => s !== ex);
    else if (ex) next = songs.map((s) => (s === ex ? { ...s, list, top: false } : s));
    else next = [...songs, { t, a, list, top: false, link: okLink(link) }];
    setSongs(next);
    const musts = next.filter((s) => s.list === "must").map(songName);
    setMoments(Object.fromEntries(Object.entries(moments).filter(([, v]) => musts.includes(v))));
  };
  const addOwn = (list) => {
    if (!own.t.trim()) return;
    const ex = findPick(own.t.trim(), own.a.trim());
    if (!ex || ex.list !== list) pick(own.t.trim(), own.a.trim(), list, own.l.trim());
    setOwn({ t: "", a: "", l: "" });
  };

  const q = sq.toLowerCase().trim();
  const shown = (sf === "All" ? library : CONFIG.songs.filter((s) => s[2] === sf)).filter((s) => !q || (s[0] + " " + s[1]).toLowerCase().includes(q));
  const musts = songs.filter((s) => s.list === "must");
  const ordered = [...songs].sort((x, y) => (x.list === y.list ? 0 : x.list === "must" ? -1 : 1) || y.top - x.top);

  const submit = (e) => {
    e.preventDefault();
    const miss = [];
    if (!guestN) miss.push("how many guests");
    if (!date) miss.push("a date");
    if (!f.name.trim()) miss.push("your name");
    if (!f.contact.trim()) miss.push("an email or phone number");
    if (miss.length) { setErr("Please add " + miss.join(", ") + "."); setText(""); return; }
    setErr(""); setStatus(""); setCopyMsg("");
    const included = CONFIG.addons.filter((a) => a.included.includes(p.id)).map((a) => a.name + " (included)");
    const top = musts.filter((s) => s.top), rest = musts.filter((s) => !s.top), nos = songs.filter((s) => s.list === "no");
    const fmt = (s, b) => "  " + b + " " + songName(s) + (okLink(s.link) ? " (" + s.link + ")" : "");
    const t = [
      "Booking request for " + CONFIG.name, "Booked using: simple version", "",
      "Date: " + pretty(date), "Time: " + clock(st) + " to " + clock(st + ln),
      "Package: " + p.name + ", playing for " + lenTxt(ln),
      "Extras: " + ([...included, ...extrasPicked.map((id) => CONFIG.addons.find((a) => a.id === id)?.name)].join(", ") || "None"),
      "Light colours: " + col, "Music: " + (sty.join(", ") || "Mixed") + (clean ? " (clean versions only)" : ""), "",
      "MOST IMPORTANT SONGS:", ...(top.length ? top.map((s) => fmt(s, "*")) : ["  None marked"]),
      "Must play:", ...(rest.length ? rest.map((s) => fmt(s, "-")) : ["  None"]),
      "Don't play:", ...(nos.length ? nos.map((s) => fmt(s, "-")) : ["  None"]),
      ...CONFIG.moments.map((m) => m + ": " + (moments[m] || "No preference")), "",
      "Party for: " + (f.for.trim() || "-"), "Guests: " + (f.guests || "-"), "Where: " + f.venue + (f.area.trim() ? ", " + f.area.trim() : ""),
      "Notes: " + (f.notes.trim() || "-"), "",
      "Quote: " + gbp(quote.total) + " (deposit " + gbp(quote.dep) + ")", "",
      "From: " + f.name.trim(), "Contact: " + f.contact.trim(),
    ].join("\n");
    setText(t);
    send(t);
  };

  const send = async (t) => {
    setStatus("sending");
    try {
      const r = await fetch("/api/book", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: t, subject: "Party booking request: " + pretty(date), contact: f.contact, website: f.website }) });
      setStatus(r.ok ? "sent" : "fallback");
    } catch { setStatus("fallback"); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopyMsg("Copied. Paste it into an email to " + CONFIG.email + "."); }
    catch { setCopyMsg("Couldn't copy automatically. Select the text above and copy it."); }
  };
  const mailto = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent("Party booking request" + (date ? ": " + pretty(date) : "")) + "&body=" + encodeURIComponent(text);
  const upd = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const dates = weekends.flat().map((x) => iso(x)).filter((k) => !taken.includes(k));
  const H = ({ children }) => <p style={{ margin: "18px 0 8px", fontWeight: 500 }}>{children}</p>;

  return (
    <>
      <section className="band book" id="book"><div className="wrap">
        <h2>Book a party</h2>
        <p className="lede">Takes about a minute. Songs and extras are optional, and you can add them later.</p>
        <div className="bk">
          <form onSubmit={submit} noValidate>
            <div className="fields">
              <label className="f">How many guests?<input type="number" min="1" max="500" inputMode="numeric" value={f.guests} onChange={(e) => setGuests(e.target.value)} placeholder="e.g. 15" /></label>
              <label className="f">Date (weekends only)<select value={date} onChange={(e) => setDate(e.target.value)}><option value="">Pick a date</option>{dates.map((k) => <option key={k} value={k}>{pretty(k)}</option>)}</select></label>
              <label className="f">Start time<select value={st} onChange={(e) => setStart(Number(e.target.value))}>{starts.map((h) => <option key={h} value={h}>{clock(h)}</option>)}</select></label>
              <label className="f">How long<select value={ln} onChange={(e) => setLen(Number(e.target.value))}>{lens.map((l) => <option key={l} value={l}>{lenTxt(l)}</option>)}</select></label>
              <label className="f">Your name (parent or host)<input type="text" autoComplete="name" value={f.name} onChange={upd("name")} /></label>
              <label className="f">Email or phone<input type="text" autoComplete="email" value={f.contact} onChange={upd("contact")} /></label>
              <label className="hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={upd("website")} /></label>
            </div>
            <p className="note" style={{ marginTop: 10 }}>{guestN > 0 ? `Your package: ${p.name} (${guestTxt(p.guests)}), ${gbp(p.rate)} an hour.` : "Enter your guest numbers and we'll pick your package."} Need longer than {lenTxt(CONFIG.maxHours)}? Say so in the notes.</p>

            <details className="card" style={{ margin: "18px 0" }}>
              <summary style={{ cursor: "pointer", fontWeight: 700, minHeight: 32 }}>Add songs, extras and party details (optional)</summary>
              <div className="fields" style={{ marginTop: 14 }}>
                <label className="f">Party for<input type="text" value={f.for} onChange={upd("for")} placeholder="e.g. Maya's 13th birthday" /></label>
                <label className="f">Where<select value={f.venue} onChange={upd("venue")}><option>At home (indoors)</option><option>Garden</option><option>Community or village hall</option><option>Other venue</option></select></label>
                <label className="f full">Town or area<input type="text" value={f.area} onChange={upd("area")} placeholder="Town only, not the full address" /></label>
              </div>
              <H>Extras</H>
              <div className="opts">{CONFIG.addons.map((a) => { const inc = a.included.includes(pk); return (
                <label className="opt" key={a.id}><input type="checkbox" checked={inc || extrasPicked.includes(a.id)} disabled={inc} onChange={() => toggle(add, setAdd, a.id)} /><b>{a.name}</b><small>{inc ? "Included" : a.price ? gbp(a.price) : "Free"}</small></label>
              ); })}</div>
              <H>Light colours</H>
              <div className="swatches">{CONFIG.colours.map((c) => (
                <button type="button" key={c[0]} className="sw" style={{ background: c[1] }} aria-label={c[0]} title={c[0]} aria-pressed={col === c[0]} onClick={() => setCol(c[0])} />
              ))}</div>
              <H>Music</H>
              <div className="opts">{CONFIG.styles.map((x) => (
                <label className="opt" key={x}><input type="checkbox" checked={sty.includes(x)} onChange={() => toggle(sty, setSty, x)} /><b>{x}</b></label>
              ))}</div>
              <label className="check"><input type="checkbox" checked={clean} onChange={(e) => setClean(e.target.checked)} /> Clean versions only (no swearing)</label>

              <H>Songs: tap Must play or Don&apos;t play, and star the most important</H>
              <div className="songbox">
                <input type="search" value={sq} onChange={(e) => setSq(e.target.value)} placeholder="Search songs or artists" aria-label="Search songs" />
                <div className="chips">{["All", ...CONFIG.styles].map((x) => <button type="button" key={x} aria-pressed={sf === x} onClick={() => setSf(x)}>{x}</button>)}</div>
                <ul className="songs">{shown.length ? shown.map((x) => { const pp = findPick(x[0], x[1]); return (
                  <li key={key(x[0], x[1]) + x[2]}><div className="t"><b>{x[0]}</b><span>{x[1]}</span></div>
                    <button type="button" className={"sb" + (pp?.list === "must" ? " on" : "")} onClick={() => pick(x[0], x[1], "must")}>Must play</button>
                    <button type="button" className={"sb no" + (pp?.list === "no" ? " on" : "")} onClick={() => pick(x[0], x[1], "no")}>Don&apos;t play</button>
                  </li>); }) : <li><div className="t"><b>No match in the list</b><span>Add it yourself below</span></div></li>}</ul>
                <div className="addown">
                  <div className="fields">
                    <label className="f">Any other song<input type="text" value={own.t} onChange={(e) => setOwn({ ...own, t: e.target.value })} placeholder="Song title" /></label>
                    <label className="f">Artist<input type="text" value={own.a} onChange={(e) => setOwn({ ...own, a: e.target.value })} placeholder="Artist" /></label>
                  </div>
                  <div className="ctas" style={{ marginTop: 10 }}>
                    <button type="button" className="btn" onClick={() => addOwn("must")}>Add to must play</button>
                    <button type="button" className="btn ghost" onClick={() => addOwn("no")}>Add to don&apos;t play</button>
                    <a className="btn ghost" href={spotifySearch(own.t || own.a ? own.t + " " + own.a : sq)} target="_blank" rel="noopener noreferrer">Find it on Spotify</a>
                  </div>
                </div>
              </div>
              {songs.length > 0 && <ul className="picked" style={{ marginTop: 12 }}>{ordered.map((x) => (
                <li key={key(x.t, x.a)}>
                  {x.list === "must" && <button type="button" className="star" aria-pressed={x.top} aria-label="Most important" title="Most important" onClick={() => setSongs(songs.map((y) => (y === x ? { ...y, top: !y.top } : y)))}>★</button>}
                  <div className="t"><b>{x.t}</b><span>{x.a}</span></div>
                  <span className={"lbl " + x.list}>{x.list === "must" ? (x.top ? "Most important" : "Must play") : "Don't play"}</span>
                  <button type="button" className="sb" onClick={() => pick(x.t, x.a, x.list)}>Remove</button>
                </li>))}</ul>}
              {musts.length > 0 && <div className="fields" style={{ marginTop: 12 }}>{CONFIG.moments.map((m) => (
                <label className="f" key={m}>{m}<select value={moments[m] || ""} onChange={(e) => setMoments({ ...moments, [m]: e.target.value })}><option value="">No preference</option>{musts.map((x) => <option key={songName(x)}>{songName(x)}</option>)}</select></label>
              ))}</div>}
              <label className="f" style={{ marginTop: 14 }}>Anything else I should know<textarea value={f.notes} onChange={upd("notes")} /></label>
            </details>

            <button className="btn" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending..." : "Send booking request"}</button>
            <p className="err" role="alert">{err}</p>
            {status === "sent" && <p className="sent">Sent! I&apos;ll reply to {f.contact.trim()} to confirm. It isn&apos;t booked until you hear back.</p>}
            {status === "fallback" && text && (
              <div className="out show">
                <b>Almost done: it couldn&apos;t send from here.</b>
                <p style={{ margin: "6px 0 0" }}>Please email it to {CONFIG.email}.</p>
                <pre>{text}</pre>
                <div className="ctas"><a className="btn" href={mailto}>Open in email</a><button type="button" className="btn ghost" onClick={copy}>Copy request</button></div>
                <p className="note">{copyMsg}</p>
              </div>
            )}
          </form>

          <aside className="quote" aria-live="polite">
            <h3>Your price</h3>
            <div className="total">{gbp(quote.total)}</div>
            <p className="when">{date ? pretty(date) + ", " + clock(st) + " to " + clock(st + ln) : "Pick a date to see your times"}</p>
            <ul className="lines">{quote.lines.map((l) => <li key={l[0]}><span>{l[0]}</span><span>{l[1] ? gbp(l[1]) : "Free"}</span></li>)}</ul>
            <p style={{ margin: 0, fontSize: 15 }}>Deposit to secure the date: <b>{gbp(quote.dep)}</b></p>
          </aside>
        </div>
      </div></section>
      <div className="bar"><span>{gbp(quote.total)}</span><a className="btn ghost" style={{ borderColor: "#fff", color: "#fff", minHeight: 40 }} href="#book">Book</a></div>
    </>
  );
}
