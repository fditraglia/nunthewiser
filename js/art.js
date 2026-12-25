// Original artwork, drawn as SVG in black, white and one red.

const nun = ({ glance = 0, disguise = false } = {}) => `
  <path d="M8 112V46a32 38 0 0 1 64 0v66z" fill="#000"/>
  <path d="M17 78V48a23 28 0 0 1 46 0v30a23 15 0 0 1-46 0z" fill="#fff"/>
  <path d="M24 46a16 17 0 0 1 32 0v9a16 17 0 0 1-32 0z" fill="#fff" stroke="#000" stroke-width="2.5"/>
  <ellipse cx="33.500" cy="50" rx="4.600" ry="3.800" fill="#fff" stroke="#000" stroke-width="1.6"/>
  <ellipse cx="46.500" cy="50" rx="4.600" ry="3.800" fill="#fff" stroke="#000" stroke-width="1.6"/>
  <circle cx="${33.5 + glance}" cy="50.500" r="2.200"/><circle cx="${46.5 + glance}" cy="50.500" r="2.200"/>
  <path d="M29 43.500q4-2.500 8-.5M43 43q4-2 8 .5" fill="none" stroke="#000" stroke-width="1.800" stroke-linecap="round"/>
  ${disguise
    ? `<path d="M40 58c-4-3.500-11-1.500-13.500 4 5.500 1.500 11 .5 13.500-2 2.500 2.500 8 3.500 13.500 2-2.500-5.500-9.500-7.500-13.500-4z"/>
       <path d="M36.500 66h7" stroke="#000" stroke-width="1.800" stroke-linecap="round"/>`
    : `<path d="M36 63q4.500 3 8.500-1" fill="none" stroke="#000" stroke-width="1.800" stroke-linecap="round"/>`}`;

const sneakers = `
  <path d="M10 121v-10h12l13 6v4zM70 121v-10H58l-13 6v4z" fill="#fff" stroke="#000" stroke-width="1.500"/>
  <path d="M10 121h25v4H10zM45 121h25v4H45z" fill="#000"/>
  <circle cx="16" cy="116" r="2"/><circle cx="24" cy="118" r="1.500"/><circle cx="64" cy="115" r="2"/><circle cx="55" cy="118" r="1.400"/>`;

function picture(markup) {
  const holder = document.createElement("div");
  holder.innerHTML = markup;
  return holder.firstElementChild;
}

// Four nuns in stained-glass windows. One is not like the others.
export function windows() {
  const one = (i) => `
    <g transform="translate(${i * 88 + 4} 0)">
      <path d="M0 126V48a40 44 0 0 1 80 0v78z" fill="#c8102e" stroke="#fff" stroke-width="3"/>
      <path d="M40 4v20M4 34l16 10M76 34L60 44M0 74h10M80 74H70" stroke="#000" stroke-width="3"/>
      <g transform="translate(0 14)">${nun(i === 2 ? { disguise: true } : { glance: i < 2 ? 1.8 : -1.8 })}</g>
      ${i === 2 ? sneakers : ""}
    </g>`;
  return picture(`<svg class="windows" viewBox="0 0 352 128" role="img" aria-label="Four nuns in stained-glass windows. One has a mustache and muddy sneakers, and the others are looking at that one.">${[0, 1, 2, 3].map(one).join("")}</svg>`);
}

// The back of every card.
export function cardBack() {
  const rays = Array.from({ length: 16 }, (_, i) => {
    const a = (i + 0.5) * Math.PI / 8;
    return `M100 122L${(100 + 260 * Math.cos(a)).toFixed(1)} ${(122 + 260 * Math.sin(a)).toFixed(1)}`;
  }).join("");
  return picture(`<svg class="art" viewBox="0 0 200 280" aria-hidden="true">
    <rect width="200" height="280" fill="#c8102e"/>
    <path d="${rays}" stroke="#000" stroke-width="3"/>
    <path d="M40 200V108a60 66 0 0 1 120 0v92z" fill="#fff" stroke="#000" stroke-width="5"/>
    <g transform="translate(46 47) scale(1.35)">${nun({ glance: 2 })}</g>
    <rect x="0" y="198" width="200" height="82" fill="#000"/>
    <text x="100" y="232" class="lettering" text-anchor="middle" font-size="34" fill="#fff">Nun the</text>
    <text x="100" y="264" class="lettering" text-anchor="middle" font-size="34" fill="#fff">Wiser</text>
  </svg>`);
}

// The same back, laid out for the small card.
export function smallBack() {
  return picture(`<svg class="art" viewBox="0 0 320 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="320" height="64" fill="#c8102e"/>
    <path d="M56 32L-40-40M56 32L-40 104M56 32L20-60M56 32L20 124M56 32L92-60M56 32L92 124M56 32H-40" stroke="#000" stroke-width="3"/>
    <path d="M28 70V32a28 29 0 0 1 56 0v38z" fill="#fff" stroke="#000" stroke-width="3"/>
    <g transform="translate(30 2) scale(.65)">${nun({ glance: 2 })}</g>
    <rect x="104" width="216" height="64" fill="#000"/>
    <text x="206" y="42" class="lettering" text-anchor="middle" font-size="31" fill="#fff">Nun the Wiser</text>
  </svg>`);
}

// ---- Portraits on the front of the cards ----
// Every card has one, in the same frame and with the same amount of black, white
// and red, so that a glance across the table does not give the impostor away.

const eye = (x, y, dx = 0, dy = 0, r = 7) => `
  <circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#000" stroke-width="2"/>
  <circle cx="${x + dx}" cy="${y + dy}" r="3.200"/>`;
const line = (d, w = 2.5) => `<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const NUNS = [
  { line: "You’re a nun who is half asleep.", face: `
    ${line("M80 72q7 6 14 0M106 72q7 6 14 0")}${line("M80 60q7-3 13 0M107 60q6-3 13 0", 2)}
    <ellipse cx="100" cy="92" rx="5" ry="6"/>
    <text x="142" y="62" class="lettering" font-size="22" fill="#fff">z</text><text x="152" y="44" class="lettering" font-size="30" fill="#fff">z</text>` },
  { line: "You’re a nun in sunglasses.", face: `
    <path d="M76 62h48v6q0 14-11 14-10 0-12-12h-2q-2 12-12 12-11 0-11-14z"/>
    <path d="M82 67l6 8M108 67l6 8" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>
    ${line("M90 95q10 6 18-3")}` },
  { line: "You’re a nun with bubble gum.", face: `
    ${eye(88, 66, 1, 3)}${eye(112, 66, -1, 3)}${line("M81 53q7-4 13 0M106 53q7-4 13 0", 2)}
    <circle cx="100" cy="97" r="15" fill="#c8102e" stroke="#000" stroke-width="2.500"/>
    <path d="M91 92q2-6 8-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` },
  { line: "You’re a nun who saw everything.", face: `
    ${eye(87, 69, 0, 0, 10)}${eye(113, 69, 0, 0, 10)}${line("M78 52q8-7 15-3M107 49q8-4 15 3", 2)}
    <ellipse cx="100" cy="95" rx="4" ry="5"/>` },
];

const IMPOSTORS = [
  { line: "You’re a raccoon in a habit.", face: `
    <path d="M77 50l4-11 9 6zM123 50l-4-11-9 6z" stroke="#000" stroke-width="2"/>
    <path d="M73 66q12-14 24 2 0 14-12 16-10-2-12-18zM127 66q-12-14-24 2 0 14 12 16 10-2 12-18z"/>
    ${eye(88, 70, 1, 0, 5.5)}${eye(112, 70, -1, 0, 5.5)}
    <path d="M94 86h12l-6 7z"/>${line("M100 93v4q-5 4-9 1M100 97q5 4 9 1", 2)}
    ${line("M84 90l-10-2M84 94l-9 3M116 90l10-2M116 94l9 3", 1.5)}` },
  { line: "You’re an escaped penguin.", face: `
    <path d="M74 76V66q0-28 26-28t26 28v10q-2 8-6 12 2-26-10-28-8 0-10 8-2-8-10-8-12 2-10 28-4-4-6-12z"/>
    <circle cx="90" cy="70" r="3.600"/><circle cx="110" cy="70" r="3.600"/>
    <path d="M89 80q11-7 22 0l-11 13z" fill="#c8102e" stroke="#000" stroke-width="2.500" stroke-linejoin="round"/>` },
  { line: "You’re a retired pirate.", face: `
    <path d="M80 49l46 14" stroke="#000" stroke-width="3"/>
    <path d="M103 59h18v10q-9 11-18 0z"/>${eye(88, 70, 1, 0)}
    <path d="M77 82q10 6 23 0 13 6 23 0-2 26-23 28-21-2-23-28z"/>
    <path d="M91 91h18v5H91z" fill="#fff"/><path d="M103 91h5v5h-5z" fill="#c8102e"/>` },
  { line: "You’re a jewel thief.", face: `
    <path d="M73 62q14-7 27 0 13-7 27 0 0 19-13 19-9 0-14-9-5 9-14 9-13 0-13-19z"/>
    ${eye(87, 70, 3, 0, 5.5)}${eye(113, 70, 3, 0, 5.5)}${line("M90 95q12 5 19-5")}
    <path d="M138 112h22l7 9-18 20-18-20z" fill="#fff" stroke="#000" stroke-width="2.500" stroke-linejoin="round"/>
    ${line("M131 121h36M143 121l6 19 6-19-6-9z", 1.8)}` },
];

export const PORTRAITS = Math.min(NUNS.length, IMPOSTORS.length);

export function portrait(impostor, i) {
  const { line: text, face } = (impostor ? IMPOSTORS : NUNS)[i];
  const drawing = picture(`<svg class="portrait" viewBox="20 0 160 150" aria-hidden="true">
    <path d="M22 150V76a78 74 0 0 1 156 0v74z" fill="#c8102e" stroke="#000" stroke-width="4"/>
    <path d="M100 4v24M42 30l22 20M158 30l-22 20M22 88h24M178 88h-24" stroke="#000" stroke-width="4"/>
    <path d="M46 150V76a54 58 0 0 1 108 0v74z"/>
    <path d="M62 118V74a38 45 0 0 1 76 0v44a38 22 0 0 1-76 0z" fill="#fff"/>
    <path d="M73 70a27 32 0 0 1 54 0v16a27 28 0 0 1-54 0z" fill="#fff" stroke="#000" stroke-width="3"/>
    ${face}</svg>`);
  return { drawing, text };
}
