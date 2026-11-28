import CONFIG from "../site.config";
import Stage from "./Stage";
import BookerFull from "./BookerFull";
import BookerLite from "./BookerLite";
import Poll from "./Poll";

const gbp = (n) => "£" + Math.round(n).toLocaleString("en-GB");
const guestTxt = (g) => (g[1] == null ? g[0] + "+ guests" : g[0] <= 1 ? "Up to " + g[1] + " guests" : g[0] + " to " + g[1] + " guests");
const clock = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); const h12 = ((hh + 11) % 12) + 1; return h12 + (mm ? ":" + String(mm).padStart(2, "0") : "") + (hh >= 12 ? "pm" : "am"); };

export default function Site({ lite = false }) {
  const safety = ["Cables taped down or covered so no one trips", "Safety-protected power leads", "Lights kept out of guests' eyes", "Fire exits kept clear"];
  if (CONFIG.patTested) safety.unshift("All mains kit PAT tested");
  if (CONFIG.insured) safety.unshift("Public liability insurance");

  return (
    <>
      <nav>
        <div className="wrap">
          <b>{CONFIG.name}</b>
          <a href="#about">About</a><a href="/gallery">Gallery</a><a href="#gear">Gear</a><a href="#packages">Packages</a><a href="#book">Book</a><a href="#faq">FAQ</a><a href="/policies">Policies</a>
        </div>
      </nav>

      <header className="band hero">
        <div className="wrap">
          <div className="row">
            <div>
              <h1>{CONFIG.name}</h1>
              <p>{CONFIG.tagline}</p>
              <span className="wk">Saturdays and Sundays only</span>
            </div>
            <div className="ctas"><a className="btn" href="#book">Book a party</a><a className="btn ghost" href="#gear">See the gear</a></div>
          </div>
        </div>
        <Stage name={CONFIG.name} />
      </header>

      <section className="band" id="about">
        <div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 28, alignItems: "start" }}>
          <div>
            <h2>About me</h2>
            {CONFIG.about.paragraphs.map((t) => <p key={t} style={{ fontSize: 17, maxWidth: "36em" }}>{t}</p>)}
            <a className="btn" href="#book" style={{ marginTop: 8 }}>Book a party</a>
          </div>
          <div className="card" style={{ borderColor: "var(--pink)", borderWidth: 2 }}>
            {CONFIG.about.facts.map((f, i) => (
              <div key={f[0]} style={{ padding: "12px 0", borderTop: i ? "1px dashed var(--line)" : "none" }}>
                <span style={{ color: "var(--mute)", fontSize: 14 }}>{f[0]}</span>
                <b style={{ display: "block", fontSize: 18 }}>{f[1]}</b>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band" id="gear">
        <div className="wrap">
          <h2>The gear</h2>
          <p className="lede">Everything comes with me, set up before your guests arrive and packed away at the end.</p>
          <div className="gear">
            {CONFIG.gear.map((g) => (
              <div className="card" key={g[0]}><b>{g[0]}</b><span>{g[1]}</span><br /><span className="tag">{g[2]}</span></div>
            ))}
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <b>Safety at every party</b>
            <ul style={{ margin: "8px 0 0", paddingLeft: 20, color: "var(--mute)" }}>{safety.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="band" id="packages">
        <div className="wrap">
          <h2>Packages</h2>
          <p className="lede">Your package is set by how many guests are coming. Just enter your numbers when you book. Parties are {CONFIG.minLength} hours or more.</p>
          <div className="pk">
            {CONFIG.packages.map((p) => (
              <div className={"card " + p.id} key={p.id}>
                <span className="chip">{p.name}</span>
                <div className="price">{gbp(p.rate)} <small>an hour</small></div>
                <b>{guestTxt(p.guests)}</b>
                <span style={{ color: "var(--mute)" }}>{p.best}</span>
                <ul>{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
                <a className="btn ghost" href="#book">Book now</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {lite ? <BookerLite /> : <BookerFull />}
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap"><Poll version={lite ? "simple" : "full"} /></div>
      </section>

      <section className="band" id="faq">
        <div className="wrap">
          <h2>Questions</h2>
          <div className="faq" style={{ marginTop: 22 }}>
            <div className="card"><h3>Which days can you do?</h3><p>Saturdays and Sundays only. Saturday parties can finish by {clock(CONFIG.latestEnd.sat)}, Sunday parties by {clock(CONFIG.latestEnd.sun)}.</p></div>
            <div className="card"><h3>How much space do you need?</h3><p>About 3 metres by 2 metres near a plug socket, on a flat floor away from doorways.</p></div>
            <div className="card"><h3>How long does setting up take?</h3><p>About an hour before the start time, and up to an hour to pack away. Setup isn&apos;t charged.</p></div>
            <div className="card"><h3>How do I book?</h3><p>Send a request from the booker. I&apos;ll confirm the date, then a deposit holds it. The rest is paid on the day.</p></div>
            <div className="card"><h3>Will it be too loud for the neighbours?</h3><p>I keep the volume right for the room, and can turn it down at a set time if you ask.</p></div>
            <div className="card"><h3>Who looks after bookings?</h3><p>A parent or guardian handles bookings and comes along to every party.</p></div>
          </div>
        </div>
      </section>

      <footer className="band">
        <div className="wrap">
          <span>{CONFIG.name}</span>
          <span>{CONFIG.email}{CONFIG.phone ? " · " + CONFIG.phone : ""}</span>
          <span><a href="/gallery">Gallery</a> · <a href="/policies#safety">Safety</a> · <a href="/policies#terms">Terms</a> · <a href="/policies#privacy">Privacy</a></span>
        </div>
      </footer>
    </>
  );
}
