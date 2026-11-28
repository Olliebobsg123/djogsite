"use client";
import { useState } from "react";

// A one-question poll. Each answer is emailed to you (needs Resend set up, like bookings).
const OPTIONS = ["Quick and easy", "It was OK", "Too long or confusing"];

export default function Poll({ version }) {
  const [pick, setPick] = useState("");
  const [comment, setComment] = useState("");
  const [state, setState] = useState("");
  const [hp, setHp] = useState("");

  const send = async () => {
    if (!pick) return;
    setState("sending");
    try {
      const r = await fetch("/api/poll", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version, answer: pick, comment, website: hp }) });
      setState(r.ok ? "done" : "error");
    } catch { setState("error"); }
  };

  if (state === "done") return <div className="card"><b>Thanks for your answer!</b></div>;

  return (
    <div className="card">
      <h3>Quick question: how easy was booking?</h3>
      <p style={{ color: "var(--mute)", margin: "6px 0 12px" }}>It takes two seconds and helps me make the site better.</p>
      <div className="opts">{OPTIONS.map((o) => (
        <label className="opt" key={o}><input type="radio" name="poll" checked={pick === o} onChange={() => setPick(o)} /><b>{o}</b></label>
      ))}</div>
      <label className="f" style={{ marginTop: 12 }}>Anything to add? (optional)<input type="text" maxLength={300} value={comment} onChange={(e) => setComment(e.target.value)} /></label>
      <label className="hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label>
      <div className="ctas" style={{ marginTop: 12 }}>
        <button type="button" className="btn" onClick={send} disabled={!pick || state === "sending"}>{state === "sending" ? "Sending..." : "Send answer"}</button>
      </div>
      {state === "error" && <p className="err">Sorry, that didn&apos;t send. Please try again later.</p>}
    </div>
  );
}
