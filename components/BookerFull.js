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
    setText([
      "Booking request for " + CONFIG.name, "Booked using: full version", "",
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
    ].join("\n"));
  };

  const send = async () => {
    setStatus("sending");
    try {
      const r = await fetch("/api/book", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, subject: "Party booking request: " + pretty(date), contact: f.contact, website: f.website }) });
      setStatus(r.ok ? "sent" : "fallback");
    } catch { setStatus("fallback"); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopyMsg("Copied. Paste it into an email to " + CONFIG.email + "."); }
    catch { setCopyMsg("Couldn't copy automatically. Select the text above and copy it."); }
  };
  const mailto = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent("Party booking request" + (date ? ": " + pretty(date) : "")) + "&body=" + encodeURIComponent(text);
  const upd = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <>
      <section className="band book" id="book"><div className="wrap">
        <h2>Build your party</h2>
        <p className="lede">Choose what you want and see the price straight away. Then send the request and I&apos;ll confirm your date.</p>
        <div className="bk">
          <form onSubmit={submit} noValidate>
            <div className="step"><h3><em>1</em> Guests and package</h3>
              <label className="f" style={{ maxWidth: 260, marginBottom: 14 }}>How many guests?<input type="number" min="1" max="500" inputMode="numeric" value={f.guests} onChange={(e) => setGuests(e.target.value)} placeholder="e.g. 15" /></label>
              <div className="opts">{CONFIG.packages.map((x) => (
                <label className="opt" key={x.id}><input type="radio" name="pk" checked={pk === x.id} disabled={!fits(x, guestN)} onChange={() => choosePk(x.id)} /><b>{x.name}</b><small>{guestTxt(x.guests)} · {gbp(x.rate)} an hour</small></label>
              ))}</div>
              {guestN > 0 && <p className="note">For {guestN} guests, your package is {p.name}.</p>}
            </div>

            <div className="step"><h3><em>2</em> Pick a weekend date</h3>
              <div className="cal">{weekends.map(([sa, su]) => (
                <div className="wkend" key={iso(sa)}><p>{sa.getDate()} {MONTHS[sa.getMonth()]} weekend</p>
                  <div className="days">{[sa, su].map((x) => { const k = iso(x); return (
                    <button type="button" key={k} className="day" aria-pressed={date === k} disabled={taken.includes(k)} onClick={() => setDate(k)}><b>{x.getDate()}</b>{DAYS[x.getDay()]}</button>
                  ); })}</div>
                </div>
              ))}</div>
              <p className="note">Crossed-out dates are already booked.</p>
            </div>

            <div className="step"><h3><em>3</em> Times</h3>
              <div className="fields">
                <label className="f">Start time<select id="fStart" value={st} onChange={(e) => setStart(Number(e.target.value))}>{starts.map((h) => <option key={h} value={h}>{clock(h)}</option>)}</select></label>
                <label className="f">How long<select id="fLen" value={ln} onChange={(e) => setLen(Number(e.target.value))}>{lens.map((l) => <option key={l} value={l}>{lenTxt(l)}</option>)}</select></label>
              </div>
              <p className="note">Any length from {lenTxt(CONFIG.minLength)} to {lenTxt(CONFIG.maxHours)}. {day === "sun" ? "Sunday" : "Saturday"} parties finish by {clock(end)}.</p>
              <p className="note" style={{ color: "var(--ink)" }}>Need longer than {lenTxt(CONFIG.maxHours)}? Let me know in the notes and we&apos;ll work something out.</p>
            </div>

            <div className="step"><h3><em>4</em> Make it yours</h3>
              <p style={{ margin: "0 0 8px", fontWeight: 500 }}>Extras</p>
              <div className="opts">{CONFIG.addons.map((a) => { const inc = a.included.includes(pk); return (
                <label className="opt" key={a.id}><input type="checkbox" checked={inc || extrasPicked.includes(a.id)} disabled={inc} onChange={() => toggle(add, setAdd, a.id)} /><b>{a.name}</b><small>{inc ? "Included" : a.price ? gbp(a.price) : "Free"}</small></label>
              ); })}</div>
              <p style={{ margin: "18px 0 8px", fontWeight: 500 }}>Light colours</p>
              <div className="swatches">{CONFIG.colours.map((c) => (
                <button type="button" key={c[0]} className="sw" style={{ background: c[1] }} aria-label={c[0]} title={c[0]} aria-pressed={col === c[0]} onClick={() => setCol(c[0])} />
              ))}</div>
              <p style={{ margin: "18px 0 8px", fontWeight: 500 }}>Music</p>
              <div className="opts">{CONFIG.styles.map((s) => (
                <label className="opt" key={s}><input type="checkbox" checked={sty.includes(s)} onChange={() => toggle(sty, setSty, s)} /><b>{s}</b></label>
              ))}</div>
              <label className="check"><input type="checkbox" checked={clean} onChange={(e) => setClean(e.target.checked)} /> Clean versions only (no swearing)</label>
            </div>

            <div className="step"><h3><em>5</em> Your songs</h3>
              <p style={{ margin: "0 0 10px", color: "var(--mute)" }}>Tap <b>Must play</b> for songs you want, or <b>Don&apos;t play</b> for ones to skip. Star the most important ones.</p>
              <div className="songbox">
                <input type="search" value={sq} onChange={(e) => setSq(e.target.value)} placeholder="Search songs or artists" aria-label="Search songs" />
                <div className="chips">{["All", ...CONFIG.styles].map((x) => <button type="button" key={x} aria-pressed={sf === x} onClick={() => setSf(x)}>{x}</button>)}</div>
                <ul className="songs">{shown.length ? shown.map((s) => { const pp = findPick(s[0], s[1]); return (
                  <li key={key(s[0], s[1]) + s[2]}><div className="t"><b>{s[0]}</b><span>{s[1]}</span></div>
                    <button type="button" className={"sb" + (pp?.list === "must" ? " on" : "")} onClick={() => pick(s[0], s[1], "must")}>Must play</button>
                    <button type="button" className={"sb no" + (pp?.list === "no" ? " on" : "")} onClick={() => pick(s[0], s[1], "no")}>Don&apos;t play</button>
                  </li>); }) : <li><div className="t"><b>No match in the list</b><span>Add it yourself below, or find it on Spotify</span></div></li>}</ul>
                <div className="addown">
                  <p style={{ margin: "0 0 8px", fontWeight: 500 }}>Can&apos;t find it? Add any song</p>
                  <div className="fields">
                    <label className="f">Song<input type="text" value={own.t} onChange={(e) => setOwn({ ...own, t: e.target.value })} placeholder="Song title" /></label>
                    <label className="f">Artist<input type="text" value={own.a} onChange={(e) => setOwn({ ...own, a: e.target.value })} placeholder="Artist" /></label>
                    <label className="f full">Spotify link (optional)<input type="url" value={own.l} onChange={(e) => setOwn({ ...own, l: e.target.value })} placeholder="Paste a link from Spotify's Share button" /></label>
                  </div>
                  <div className="ctas" style={{ marginTop: 10 }}>
                    <button type="button" className="btn" onClick={() => addOwn("must")}>Add to must play</button>
                    <button type="button" className="btn ghost" onClick={() => addOwn("no")}>Add to don&apos;t play</button>
                    <a className="btn ghost" href={spotifySearch(own.t || own.a ? own.t + " " + own.a : sq)} target="_blank" rel="noopener noreferrer">Find it on Spotify</a>
                  </div>
                </div>
              </div>
              <p style={{ margin: "20px 0 8px", fontWeight: 500 }}>Your list {songs.length ? <span className="note">({musts.length} must play, {songs.length - musts.length} don&apos;t play)</span> : null}</p>
              <ul className="picked">{ordered.length ? ordered.map((s) => (
                <li key={key(s.t, s.a)}>
                  {s.list === "must" && <button type="button" className="star" aria-pressed={s.top} aria-label="Most important" title="Most important" onClick={() => setSongs(songs.map((x) => (x === s ? { ...x, top: !x.top } : x)))}>★</button>}
                  <div className="t"><b>{s.t}</b><span>{s.a}{okLink(s.link) ? <> · <a href={s.link} target="_blank" rel="noopener noreferrer">Spotify</a></> : null}</span></div>
                  <span className={"lbl " + s.list}>{s.list === "must" ? (s.top ? "Most important" : "Must play") : "Don't play"}</span>
                  <button type="button" className="sb" onClick={() => pick(s.t, s.a, s.list)}>Remove</button>
                </li>)) : <li className="empty">No songs picked yet.</li>}</ul>
              <p style={{ margin: "20px 0 8px", fontWeight: 500 }}>Special moments</p>
              <div className="fields">{CONFIG.moments.map((m) => (
                <label className="f" key={m}>{m}<select value={moments[m] || ""} onChange={(e) => setMoments({ ...moments, [m]: e.target.value })}><option value="">No preference</option>{musts.map((s) => <option key={songName(s)}>{songName(s)}</option>)}</select></label>
              ))}</div>
            </div>

            <div className="step"><h3><em>6</em> About the party</h3>
              <div className="fields">
                <label className="f">Party for<input type="text" value={f.for} onChange={upd("for")} placeholder="e.g. Maya's 13th birthday" /></label>
                <label className="f">Where<select value={f.venue} onChange={upd("venue")}><option>At home (indoors)</option><option>Garden</option><option>Community or village hall</option><option>Other venue</option></select></label>
                <label className="f">Town or area<input type="text" value={f.area} onChange={upd("area")} placeholder="Town only, not the full address" /></label>
                <label className="f">Your name (parent or host)<input type="text" autoComplete="name" value={f.name} onChange={upd("name")} /></label>
                <label className="f">Email or phone<input type="text" autoComplete="email" value={f.contact} onChange={upd("contact")} /></label>
                <label className="f full">Anything else I should know<textarea value={f.notes} onChange={upd("notes")} /></label>
                <label className="hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={upd("website")} /></label>
              </div>
            </div>

            <button className="btn" type="submit">Get my booking request</button>
            <p className="err" role="alert">{err}</p>
            {text && (
              <div className="out show">
                <b>Your request is ready.</b>
                <pre>{text}</pre>
                {status === "sent" ? (
                  <p className="sent">Sent! I&apos;ll reply to {f.contact.trim()} to confirm. It isn&apos;t booked until you hear back.</p>
                ) : (
                  <>
                    <div className="ctas">
                      {status !== "fallback" && <button type="button" className="btn" onClick={send} disabled={status === "sending"}>{status === "sending" ? "Sending..." : "Send request"}</button>}
                      <button type="button" className={status === "fallback" ? "btn" : "btn ghost"} onClick={copy}>Copy request</button>
                      <a className="btn ghost" href={mailto}>Open in email</a>
                    </div>
                    {status === "fallback" && <p className="err">Couldn&apos;t send it from here. Copy it or open it in your email and send it to {CONFIG.email}.</p>}
                    <p className="note">{copyMsg}</p>
                  </>
                )}
              </div>
            )}
          </form>

          <aside className="quote" aria-live="polite">
            <h3>Your quote</h3>
            <div className="total">{gbp(quote.total)}</div>
            <p className="when">{date ? pretty(date) + ", " + clock(st) + " to " + clock(st + ln) : "Pick a date to see your times"}</p>
            <ul className="lines">{quote.lines.map((l) => <li key={l[0]}><span>{l[0]}</span><span>{l[1] ? gbp(l[1]) : "Free"}</span></li>)}</ul>
            <p style={{ margin: 0, fontSize: 15 }}>Deposit to secure the date: <b>{gbp(quote.dep)}</b></p>
          </aside>
        </div>
      </div></section>
      <div className="bar"><span>{gbp(quote.total)}</span><a className="btn ghost" style={{ borderColor: "#fff", color: "#fff", minHeight: 40 }} href="#book">Quote</a></div>
    </>
  );
}
