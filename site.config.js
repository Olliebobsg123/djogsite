// ===== EDIT ME: everything on the website comes from this file =====
const CONFIG = {
  name: "DJ OG",
  tagline: "Party sound and lights for birthdays and house parties.",
  email: "ogdjbooking@gmail.com",
  phone: "", // leave empty to hide it
  minLength: 2, // shortest party in hours
  minimumCharge: 0, // lowest price for any booking, e.g. 60
  depositPercent: 25,
  earliestStart: 12, // 12 = midday
  latestEnd: { sat: 23, sun: 21 }, // 23 = 11pm, 21 = 9pm
  maxHours: 5, // longest party in hours
  weeksAhead: 12,
  // Used on the Policies page
  travelMiles: 10, // how far you'll travel for a party
  cancelDays: 14, // cancel this many days before or more = deposit back
  policyDate: "27 November 2026", // change when you update the policies
  booked: [], // extra dates to block by hand (YYYY-MM-DD). Your Google Calendar is checked automatically.
  patTested: false, // change to true once it's done
  insured: false, // change to true once you have cover
  gear: [
    ["Big party speakers", "Loud, clear sound that fills the room and gets everyone dancing", "Sound"],
    ["Moving lights", "Cool beams of colour that sweep across the dance floor", "Lights"],
    ["Colour wash lights", "Light up the walls in any colour to match your party", "Lights"],
    ["Wireless microphone", "For birthday shout-outs, speeches and party games", "Mic"],
    ["Live DJ mixing", "Songs mixed live so the music never stops", "Music"],
  ],
  // The "About me" section. Change the words to sound like you.
  about: {
    paragraphs: [
      "I'm Ollie. I'm 13 I love lighting design and have been obessed with Sound since I was little.",
      "I've got a little sister who I am always djing for and have done a few parties for her and her freinds",
      "I love to DJ and do lighting design and hope to one day make a career out of it!",
      "Every party is planned around you: pick the songs that matter, the light colours and how long you want me there. I play clean versions for younger crowds, and a parent or guardian comes along to every party.",
    ],
    facts: [
      ["When", "Saturdays and Sundays"],
      ["Music", "Chart pop, throwbacks, party dances and more"],
      ["What I bring", "Speakers, lights, microphone and decks"],
      ["Younger crowds", "Clean versions only"],
    ],
  },
  // rate = £ per hour for each package. guests = [smallest, biggest] party size (null = no limit)
  packages: [
    { id: "bronze", name: "Bronze", rate: 30, guests: [1, 20], best: "Small parties at home",
      items: ["Big party speakers", "Colourful lights", "Requests on the night"] },
    { id: "silver", name: "Silver", rate: 35, guests: [21, 30], best: "Birthday parties at home or in a hall",
      items: ["Big party speakers", "Colourful lights + moving light beams", "Microphone for speeches", "Send me your playlist before the party"] },
    { id: "gold", name: "Gold", rate: 50, guests: [31, null], best: "Bigger parties and discos",
      items: ["Big party speakers", "The full light show", "Microphone + hosted party games", "We plan the music together", "Special entrance for the birthday person"] },
  ],
  defaultLength: 2, // hours the booker starts on
  addons: [
    { id: "mic", name: "Microphone", price: 10, included: ["silver", "gold"] },
    { id: "heads", name: "Moving light beams", price: 15, included: ["silver", "gold"] },
    { id: "games", name: "Hosted party games", price: 15, included: ["gold"] },
    { id: "intro", name: "Special birthday entrance", price: 10, included: ["gold"] },
    { id: "plan", name: "Plan the music together", price: 0, included: ["gold"] },
  ],
  colours: [
    ["Pink", "#ff3d8b"], ["Blue", "#3f7bff"], ["Purple", "#a34bff"], ["Green", "#2fe07a"], ["Gold", "#ffd23f"],
    ["Rainbow", "conic-gradient(#ff3d8b,#ffd23f,#2fe07a,#3fe0ff,#a34bff,#ff3d8b)"],
  ],
  styles: ["Chart pop", "Hip-hop and rap", "Dance and house", "Throwbacks", "Kids' party songs", "Rock and indie", "Party dances"],
  // Songs people can pick from: [title, artist, style]. Add as many as you like.
  songs: [
    ["Espresso", "Sabrina Carpenter", "Chart pop"], ["APT.", "ROSÉ & Bruno Mars", "Chart pop"], ["Die With A Smile", "Lady Gaga & Bruno Mars", "Chart pop"],
    ["Birds of a Feather", "Billie Eilish", "Chart pop"], ["Pink Pony Club", "Chappell Roan", "Chart pop"], ["HOT TO GO!", "Chappell Roan", "Chart pop"],
    ["Beautiful Things", "Benson Boone", "Chart pop"], ["Greedy", "Tate McRae", "Chart pop"], ["Houdini", "Dua Lipa", "Chart pop"],
    ["Levitating", "Dua Lipa", "Chart pop"], ["Flowers", "Miley Cyrus", "Chart pop"], ["As It Was", "Harry Styles", "Chart pop"],
    ["Cruel Summer", "Taylor Swift", "Chart pop"], ["Shake It Off", "Taylor Swift", "Chart pop"], ["Blinding Lights", "The Weeknd", "Chart pop"],
    ["Dance Monkey", "Tones and I", "Chart pop"], ["Abracadabra", "Lady Gaga", "Chart pop"],
    ["Padam Padam", "Kylie Minogue", "Dance and house"], ["Murder on the Dancefloor", "Sophie Ellis-Bextor", "Dance and house"], ["Titanium", "David Guetta ft. Sia", "Dance and house"],
    ["Don't You Worry Child", "Swedish House Mafia", "Dance and house"], ["Wake Me Up", "Avicii", "Dance and house"], ["Gangnam Style", "PSY", "Dance and house"],
    ["Uptown Funk", "Mark Ronson ft. Bruno Mars", "Throwbacks"], ["Happy", "Pharrell Williams", "Throwbacks"], ["Can't Stop the Feeling!", "Justin Timberlake", "Throwbacks"],
    ["I Gotta Feeling", "Black Eyed Peas", "Throwbacks"], ["Hey Ya!", "OutKast", "Throwbacks"], ["Dancing Queen", "ABBA", "Throwbacks"],
    ["Don't Stop Me Now", "Queen", "Throwbacks"], ["Celebration", "Kool & The Gang", "Throwbacks"], ["Sweet Caroline", "Neil Diamond", "Throwbacks"],
    ["Wannabe", "Spice Girls", "Throwbacks"], ["Shut Up and Dance", "Walk the Moon", "Rock and indie"], ["Mr. Brightside", "The Killers", "Rock and indie"],
    ["Seven Nation Army", "The White Stripes", "Rock and indie"], ["Happy Birthday", "Stevie Wonder", "Kids' party songs"], ["Baby Shark", "Pinkfong", "Kids' party songs"],
    ["Let It Go", "Idina Menzel", "Kids' party songs"], ["We Don't Talk About Bruno", "Encanto cast", "Kids' party songs"], ["Cha Cha Slide", "DJ Casper", "Party dances"],
    ["Macarena", "Los del Río", "Party dances"], ["Cotton Eye Joe", "Rednex", "Party dances"], ["YMCA", "Village People", "Party dances"],
    ["Superman", "Black Lace", "Party dances"], ["Gangnam Style", "PSY", "Party dances"],
  ],
  moments: ["Birthday entrance song", "Happy birthday / cake moment", "Last song of the night"],
};
// ===== end of EDIT ME =====

export default CONFIG;
