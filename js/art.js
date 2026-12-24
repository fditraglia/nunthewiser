// Placeholder artwork for the title screen.
export function nuns() {
  const plain = `
    <path d="M6 118V46a24 28 0 0 1 48 0v72z" fill="#000" stroke="#fff" stroke-width="3"/>
    <path d="M14 66V46a16 19 0 0 1 32 0v20a16 10 0 0 1-32 0z" fill="#fff"/>
    <path d="M19 46a11 12 0 0 1 22 0v5a11 12 0 0 1-22 0z" fill="#fff" stroke="#000" stroke-width="2"/>
    <circle cx="26" cy="47" r="1.9"/><circle cx="34" cy="47" r="1.9"/>`;
  const smile = `<path d="M27 55q3 2.5 6 0" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round"/>`;
  const disguise = `
    <path d="M30 53c-3-3-8-1-10 3 4 1 8 0 10-2 2 2 6 3 10 2-2-4-7-6-10-3z"/>
    <path d="M9 126v-9h9l8 5v4zM51 126v-9h-9l-8 5v4z" fill="#fff" stroke="#000" stroke-width="1"/>
    <path d="M9 126h17v3H9zM34 126h17v3H34z" fill="#c8102e"/>
    <circle cx="14" cy="121" r="1.6"/><circle cx="20" cy="123" r="1.2"/><circle cx="45" cy="121" r="1.6"/><circle cx="39" cy="123.500" r="1.1"/>`;
  const one = (i) => `<g transform="translate(${i * 62} 0)">${plain}${i === 3 ? disguise : smile}</g>`;
  const holder = document.createElement("div");
  holder.innerHTML = `<svg class="nuns" viewBox="0 12 308 120" role="img" aria-label="A row of five nuns. One has a mustache and muddy sneakers.">${[0, 1, 2, 3, 4].map(one).join("")}</svg>`;
  return holder.firstChild;
}
