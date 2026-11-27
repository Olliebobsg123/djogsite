import CONFIG from "../../site.config";
import SubPage from "../../components/SubPage";

export const metadata = { title: `Policies | ${CONFIG.name}` };

const clock = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); const h12 = ((hh + 11) % 12) + 1; return h12 + (mm ? ":" + String(mm).padStart(2, "0") : "") + (hh >= 12 ? "pm" : "am"); };

function Part({ id, title, intro, items }) {
  return (
    <div id={id} className="card" style={{ padding: "clamp(18px, 3vw, 32px)", marginBottom: 18 }}>
      <h2 style={{ fontSize: "clamp(26px, 3.5vw, 36px)" }}>{title}</h2>
      {intro && <p style={{ color: "var(--mute)", maxWidth: "44em" }}>{intro}</p>}
      {items.map(([head, text]) => (
        <div key={head} style={{ padding: "12px 0", borderTop: "1px dashed var(--line)" }}>
          <b style={{ display: "block", fontSize: 17 }}>{head}</b>
          <p style={{ margin: "4px 0 0", maxWidth: "44em" }}>{text}</p>
        </div>
      ))}
    </div>
  );
}

export default function Policies() {
  const n = CONFIG.name, dep = CONFIG.depositPercent;

  const safety = [
    ["Electrical safety", (CONFIG.patTested ? "All mains equipment is PAT tested every year and " : "All mains equipment is ") + "checked by eye before every party. Power goes through RCD-protected leads, which cut the power straight away if anything goes wrong, and extension leads are never plugged into each other."],
    ["Cables and trips", "Cables are kept out of walkways, and any that cross a floor are taped down or covered."],
    ["Speakers and lights", "Speakers and lights stand on steady stands with their legs fully out, on flat ground, away from doors and walkways. Anything raised up high has a safety cable as a second fixing."],
    ["Lights and eyes", "Moving lights are aimed over people's heads, never straight into faces, and kept away from curtains and decorations because they get warm."],
    ["Smoke and haze", "No smoke or haze machines are used unless the host and venue agree first, as they can set off fire alarms."],
    ["Fire exits", "Equipment never blocks doors, fire exits or escape routes."],
    ["Volume", "Music is kept at a sensible level for the room and the age of the guests, and can be turned down at any time if you ask."],
    ["Supervision", "A parent or guardian comes to every party. The party finishes by " + clock(CONFIG.latestEnd.sat) + " on Saturdays and " + clock(CONFIG.latestEnd.sun) + " on Sundays, with breaks during longer parties."],
    ["Stopping if it isn't safe", `${n} may turn the music down, pause or stop if something becomes unsafe, for example drinks near the equipment, people climbing on speakers, or a problem with the power.`],
    ...(CONFIG.insured ? [["Insurance", `${n} has public liability insurance. A copy is available on request.`]] : []),
  ];

  const terms = [
    ["Booking", `A party is booked once ${n} has confirmed the date by email and the ${dep}% deposit has been paid. Sending a request through the website does not book the date on its own.`],
    ["Paying", "The rest of the price is paid on the day of the party, before the music starts. The price is the one confirmed by email when you booked."],
    ["If you cancel", `Tell us as soon as you can. If you cancel ${CONFIG.cancelDays} days or more before the party, your deposit is refunded in full. If you cancel less than ${CONFIG.cancelDays} days before, the deposit is not refunded.`],
    ["If we cancel", `If ${n} has to cancel, for example because of illness, you get back everything you have paid.`],
    ["Times", `Party times are agreed when you book. Setting up takes about an hour before the start time and packing away up to an hour after, and is not charged. Extra time on the night is only possible if agreed and still within the finishing times.`],
    ["What you need to provide", "A flat space of about 3 metres by 2 metres, near two working plug sockets, and somewhere to park or unload nearby. Garden parties need a covered area such as a gazebo, because the equipment can't be used in the rain."],
    ["Guests", "The host is responsible for the guests, including looking after any children at the party. Please keep drinks and food away from the equipment."],
    ["Music", "Song requests are welcome and the must-play list is followed where possible, but the DJ chooses the final running order. Clean versions are played for younger crowds or whenever you ask."],
    ["Damage", "If equipment is damaged on purpose or through careless behaviour by guests, the host may be asked to pay for the repair."],
    ["Venues", `If the party is at a hall or other venue, the host is responsible for booking it and checking it allows a DJ and music. ${n} travels up to about ${CONFIG.travelMiles} miles; further may be possible if you ask.`],
    ["Our responsibility", `${n} will always take reasonable care. Unless the law says otherwise, the most ${n} is responsible for is the price you paid for the party.`],
  ];

  const privacy = [
    ["What we collect", "When you send a booking request we receive the details you type in: your name, your email address or phone number, the party date and times, where it is (town only), how many guests are coming, your package and extras, your song choices and any notes."],
    ["Why", "Only to reply to you, arrange and run your party, and keep a record of bookings and payments. We never use your details for anything else, and we never sell them or pass them to anyone for marketing."],
    ["Where it's kept", "Booking requests arrive in our email inbox (Gmail). If you use the Send request button, the email is delivered by a service called Resend. Confirmed bookings go in a private Google Calendar, and only the date is shown on this website, never your name or details. The website is hosted by Vercel."],
    ["How long", "We keep booking details for up to 12 months after your party, then delete them. Payment records may be kept longer if the law requires it."],
    ["Photos", "We only post photos or videos from a party on this website or social media with the host's permission, and never pictures where a child can be recognised unless their parent or guardian has agreed."],
    ["Cookies", "This website doesn't use cookies or tracking. The fonts load from Google and the site is hosted by Vercel, so like any website your browser's address is seen by them when the page loads."],
    ["Your rights", `You can ask to see the details we hold about you, correct them, or have them deleted, by emailing ${CONFIG.email}. If you're unhappy with how your details were handled, you can complain to the Information Commissioner's Office at ico.org.uk.`],
  ];

  return (
    <SubPage>
      <section className="band">
        <div className="wrap">
          <h1 style={{ fontSize: "clamp(40px, 7vw, 72px)" }}>Policies</h1>
          <p className="lede">How {n} keeps parties safe, the booking terms, and how your details are looked after. Last updated {CONFIG.policyDate}.</p>
          <div className="ctas" style={{ marginBottom: 24 }}>
            <a className="btn ghost" href="#safety">Safety</a><a className="btn ghost" href="#terms">Terms of booking</a><a className="btn ghost" href="#privacy">Privacy</a>
          </div>
          <Part id="safety" title="Safety policy" intro="Every party is set up with safety first, for guests, the venue and the DJ." items={safety} />
          <Part id="terms" title="Terms of booking" intro="These apply to every booking. Booking a party means you agree to them." items={terms} />
          <Part id="privacy" title="Privacy policy" intro={`Questions about your details? Email ${CONFIG.email}.`} items={privacy} />
        </div>
      </section>
    </SubPage>
  );
}
