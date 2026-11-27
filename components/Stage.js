export default function Stage({ name }) {
  const pars = [140, 430, 770, 1060];
  const crowd = [[80, 440, 0], [190, 452, 1], [300, 446, 0], [410, 456, 1], [520, 448, 0], [660, 452, 1], [770, 444, 0], [880, 454, 1], [990, 446, 0], [1110, 450, 1]];
  return (
    <div className="stage" aria-hidden="true">
      <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="bm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <linearGradient id="wP" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff3d8b" stopOpacity=".7" /><stop offset="1" stopColor="#ff3d8b" stopOpacity="0" /></linearGradient>
          <linearGradient id="wL" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ffd23f" stopOpacity=".6" /><stop offset="1" stopColor="#ffd23f" stopOpacity="0" /></linearGradient>
          <linearGradient id="wC" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#3fe0ff" stopOpacity=".6" /><stop offset="1" stopColor="#3fe0ff" stopOpacity="0" /></linearGradient>
          <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1245" /><stop offset="1" stopColor="#12061d" /></linearGradient>
          <g id="person"><circle cx="0" cy="-58" r="17" /><path d="M-30 0 C-30 -32 -20 -40 0 -40 C20 -40 30 -32 30 0Z" /></g>
          <g id="arms"><circle cx="0" cy="-58" r="17" /><path d="M-30 0 C-30 -32 -20 -40 0 -40 C20 -40 30 -32 30 0Z" /><path d="M-22 -34 L-40 -92 L-32 -95 L-12 -40Z M22 -34 L40 -92 L32 -95 L12 -40Z" /></g>
          <g id="spk"><rect x="-6" y="40" width="12" height="150" fill="#3b2457" /><path d="M0 190 L-50 250 M0 190 L50 250 M0 190 L0 250" stroke="#3b2457" strokeWidth="8" /><rect x="-48" y="-80" width="96" height="140" rx="8" fill="#0e0717" /><rect x="-48" y="-80" width="96" height="6" rx="3" fill="#4d3270" /><circle cx="0" cy="18" r="34" fill="#1d1030" stroke="#4d3270" strokeWidth="4" /><circle cx="0" cy="18" r="12" fill="#2f1b4a" /><path d="M-26 -62 H26 L14 -36 H-14Z" fill="#26153d" /></g>
          <g id="mh"><rect x="-22" y="4" width="44" height="16" rx="4" fill="#0e0717" /><path d="M-18 4 V-22 M18 4 V-22" stroke="#2f1b4a" strokeWidth="7" /><rect x="-16" y="-36" width="32" height="30" rx="10" fill="#1d1030" /><circle cx="0" cy="-30" r="9" fill="#fff" opacity=".9" /></g>
        </defs>
        <rect width="1200" height="440" fill="#1e0d30" />
        <polygon points="140,330 60,0 240,0" fill="url(#wP)" />
        <polygon points="430,330 360,0 520,0" fill="url(#wL)" />
        <polygon points="770,330 690,0 850,0" fill="url(#wC)" />
        <polygon points="1060,330 980,0 1140,0" fill="url(#wP)" />
        <g className="beam" style={{ transformOrigin: "300px 312px" }}><polygon points="300,312 210,-40 330,-40" fill="url(#bm)" /></g>
        <g className="beam b2" style={{ transformOrigin: "440px 312px" }}><polygon points="440,312 400,-40 520,-40" fill="url(#bm)" opacity=".8" /></g>
        <g className="beam b3" style={{ transformOrigin: "760px 312px" }}><polygon points="760,312 680,-40 800,-40" fill="url(#bm)" opacity=".8" /></g>
        <g className="beam b4" style={{ transformOrigin: "900px 312px" }}><polygon points="900,312 870,-40 990,-40" fill="url(#bm)" /></g>
        <rect y="330" width="1200" height="110" fill="url(#fl)" />
        <g fill="#0b0412">{pars.map((x) => <rect key={x} x={x - 12} y="322" width="24" height="12" rx="3" />)}</g>
        <use href="#spk" x="120" y="120" />
        <use href="#spk" x="1080" y="120" />
        <rect x="400" y="250" width="400" height="22" rx="4" fill="#2f1b4a" />
        <rect x="410" y="272" width="380" height="100" fill="#0e0717" />
        <text x="600" y="334" textAnchor="middle" fill="#ff3d8b" fontFamily="Unbounded,Arial Black,sans-serif" fontSize="30" fontWeight="800">{name.toUpperCase()}</text>
        <rect x="500" y="226" width="200" height="24" rx="6" fill="#1d1030" stroke="#4d3270" strokeWidth="3" />
        <circle cx="545" cy="238" r="9" fill="#3fe0ff" /><circle cx="655" cy="238" r="9" fill="#3fe0ff" /><rect x="590" y="232" width="20" height="12" rx="2" fill="#ffd23f" />
        <path d="M560 226 L575 170 H640 L625 226Z" fill="#c8c3d4" /><path d="M566 220 L579 176 H634 L621 220Z" fill="#3b2457" />
        <use href="#mh" x="300" y="312" /><use href="#mh" x="440" y="248" /><use href="#mh" x="760" y="248" /><use href="#mh" x="900" y="312" />
        <g fill="#0b0412">{crowd.map(([x, y, a]) => <use key={x} href={a ? "#arms" : "#person"} x={x} y={y} />)}</g>
      </svg>
    </div>
  );
}
