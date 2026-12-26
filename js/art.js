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

// Four nuns in stained-glass windows. One is not like the others. Each frame is
// drawn last, so that it covers the ends of the bars.
export function windows() {
  const frame = "M0 126V48a40 44 0 0 1 80 0v78z";
  const one = (i) => `
    <g transform="translate(${i * 88 + 4} 0)">
      <path d="${frame}" fill="#c8102e"/>
      <path d="M40 4v20M2.200 32.900L20 44M77.800 32.900L60 44M0 74h10M80 74H70" stroke="#000" stroke-width="3"/>
      <g transform="translate(0 14)">${nun(i === 2 ? { disguise: true } : { glance: i < 2 ? 1.8 : -1.8 })}</g>
      ${i === 2 ? sneakers : ""}
      <path d="${frame}" fill="none" stroke="#fff" stroke-width="3"/>
    </g>`;
  return picture(`<svg class="windows" viewBox="0 0 352 128" role="img" aria-label="Four nuns in stained-glass windows. One has a mustache and muddy sneakers, and the others are looking at that one.">${[0, 1, 2, 3].map(one).join("")}</svg>`);
}

// The back of every card. It fills the card ("slice"), and the backgrounds run
// past its edges, because any gap would show the ends of the rays on the white
// border.
export function cardBack() {
  const rays = Array.from({ length: 16 }, (_, i) => {
    const a = (i + 0.5) * Math.PI / 8;
    return `M100 122L${(100 + 260 * Math.cos(a)).toFixed(1)} ${(122 + 260 * Math.sin(a)).toFixed(1)}`;
  }).join("");
  return picture(`<svg class="art" viewBox="0 0 200 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect x="-10" y="-10" width="220" height="300" fill="#c8102e"/>
    <path d="${rays}" stroke="#000" stroke-width="3"/>
    <path d="M40 200V108a60 66 0 0 1 120 0v92z" fill="#fff" stroke="#000" stroke-width="5"/>
    <g transform="translate(46 47) scale(1.35)">${nun({ glance: 2 })}</g>
    <rect x="-10" y="198" width="220" height="92" fill="#000"/>
    <text x="100" y="232" class="lettering" text-anchor="middle" font-size="34" fill="#fff">Nun the</text>
    <text x="100" y="264" class="lettering" text-anchor="middle" font-size="34" fill="#fff">Wiser</text>
  </svg>`);
}

// The same back, laid out for the small card.
export function smallBack() {
  return picture(`<svg class="art" viewBox="0 0 320 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect x="-10" y="-10" width="340" height="84" fill="#c8102e"/>
    <path d="M56 32L-40-40M56 32L-40 104M56 32L20-60M56 32L20 124M56 32L92-60M56 32L92 124M56 32H-40" stroke="#000" stroke-width="3"/>
    <path d="M28 70V32a28 29 0 0 1 56 0v38z" fill="#fff" stroke="#000" stroke-width="3"/>
    <g transform="translate(30 2) scale(.65)">${nun({ glance: 2 })}</g>
    <rect x="104" y="-10" width="226" height="84" fill="#000"/>
    <text x="206" y="42" class="lettering" text-anchor="middle" font-size="31" fill="#fff">Your card</text>
  </svg>`);
}

// The front of the big card: a normal nun, or the one with the mustache from the
// title screen. There are only these two, so nobody looks for a meaning in them.
export function portrait(impostor) {
  return picture(`<svg class="portrait" viewBox="20 0 160 150" aria-hidden="true">
    <path d="M22 150V76a78 74 0 0 1 156 0v74z" fill="#c8102e" stroke="#000" stroke-width="4"/>
    <path d="M100 4v24M40.900 29l23.100 21M159.100 29l-23.100 21M22 88h24M178 88h-24" stroke="#000" stroke-width="4"/>
    <svg x="37" y="16" width="126" height="134" viewBox="4 7 72 76.600">${nun({ disguise: impostor })}</svg>
  </svg>`);
}
