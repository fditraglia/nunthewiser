// Everything the phones must agree on. No browser features are used here, so the
// same file runs in the tests. All random choices use 32-bit integer math only.

export const LIMITS = { minPlayers: 3, maxPlayers: 8, maxName: 12, minRounds: 1, maxRounds: 16 };
export const OUTCOMES = ["escaped", "guessed", "wrong", "spoiled"];

// ---- Seeded random numbers ----

// Turns text into four 32-bit integers (cyrb128).
function hash(text) {
  let a = 1779033703, b = 3144134277, c = 1013904242, d = 2773480762;
  for (let i = 0; i < text.length; i++) {
    const k = text.charCodeAt(i);
    a = b ^ Math.imul(a ^ k, 597399067);
    b = c ^ Math.imul(b ^ k, 2869860233);
    c = d ^ Math.imul(c ^ k, 951274213);
    d = a ^ Math.imul(d ^ k, 2716044179);
  }
  a = Math.imul(c ^ (a >>> 18), 597399067);
  b = Math.imul(d ^ (b >>> 22), 2869860233);
  c = Math.imul(a ^ (c >>> 17), 951274213);
  d = Math.imul(b ^ (d >>> 19), 2716044179);
  return [a ^ b ^ c ^ d, b ^ a, c ^ a, d ^ a];
}

// A separate stream of 32-bit integers for each purpose (sfc32).
function stream(seed, purpose) {
  let [a, b, c, d] = hash(`${seed}|${purpose}`);
  const next = () => {
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return t >>> 0;
  };
  for (let i = 0; i < 15; i++) next();
  return next;
}

// A whole number from 0 to n - 1, each equally likely. Values that would favor
// the smaller results are drawn again.
function below(next, n) {
  const limit = 4294967296 - (4294967296 % n);
  let x;
  do x = next(); while (x >= limit);
  return x % n;
}

function shuffle(next, items) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = below(next, i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---- Rounds ----

// game: { seed, names, rounds, themes }, where themes holds positions in the
// theme list. Players are numbered from 0 in the order of their names.
export function roundInfo(game, content, round) {
  const { seed, names, themes } = game;
  const order = shuffle(stream(seed, "themes"), themes);
  const theme = content.themes[order[(round - 1) % order.length]];
  const visit = Math.floor((round - 1) / order.length);
  return {
    round,
    theme: theme.name,
    words: theme.words,
    word: shuffle(stream(seed, `words:${theme.id}`), theme.words)[visit],
    impostor: below(stream(seed, `impostor:${round}`), names.length),
    starter: below(stream(seed, `starter:${round}`), names.length),
  };
}

// Which portrait a player's card shows. Only that player's phone uses this.
export const pick = (game, round, player, n) =>
  below(stream(game.seed, `portrait:${round}:${player}`), n);

export const timesAround = (players) => (players <= 4 ? 2 : 1);

// ---- Scores ----

export function scores(game, content, outcomes) {
  const points = game.names.map(() => 0);
  outcomes.forEach((outcome, i) => {
    const { impostor } = roundInfo(game, content, i + 1);
    if (outcome === "escaped") points[impostor] += 2;
    if (outcome === "guessed") points[impostor] += 1;
    if (outcome === "wrong") {
      points.forEach((_, p) => { if (p !== impostor) points[p] += 1; });
    }
  });
  return points;
}

// The players sharing the highest score, or nobody if no points were scored.
export function winners(points) {
  const top = Math.max(...points);
  return top === 0 ? [] : points.flatMap((p, i) => (p === top ? [i] : []));
}

// ---- Names and links ----

export const cleanName = (name) => name.normalize("NFC").replace(/\s+/g, " ").trim();

// Returns { index, message } for the first problem, or null if the names are fine.
export function nameProblem(names) {
  const seen = new Set();
  for (const [index, raw] of names.entries()) {
    const name = cleanName(raw);
    if (!name) return { index, message: "Every box needs a name." };
    if ([...name].length > LIMITS.maxName) {
      return { index, message: `Names can have up to ${LIMITS.maxName} characters.` };
    }
    const key = name.toLowerCase();
    if (seen.has(key)) return { index, message: `There are two players called ${name}.` };
    seen.add(key);
  }
  return null;
}

export function encodeGame({ seed, names, rounds, themes }) {
  const mask = themes.reduce((sum, t) => sum + 2 ** t, 0);
  const list = names.map(encodeURIComponent).join(",");
  return `g=${seed}&r=${rounds}&t=${mask.toString(16)}&p=${list}`;
}

// Returns the game, or null if the link is damaged.
export function decodeGame(text, themeCount) {
  const m = /^#?g=([a-z0-9]{4,16})&r=(\d{1,2})&t=([0-9a-f]{1,13})&p=([^&]+)$/.exec(text);
  if (!m) return null;
  const rounds = Number(m[2]);
  const mask = parseInt(m[3], 16);
  let names;
  try { names = m[4].split(",").map(decodeURIComponent); } catch { return null; }
  const themes = [];
  for (let t = 0; t < themeCount; t++) if (Math.floor(mask / 2 ** t) % 2 === 1) themes.push(t);
  const valid =
    rounds >= LIMITS.minRounds && rounds <= LIMITS.maxRounds &&
    mask > 0 && mask < 2 ** themeCount &&
    names.length >= LIMITS.minPlayers && names.length <= LIMITS.maxPlayers &&
    names.every((n) => n === cleanName(n)) && nameProblem(names) === null;
  return valid ? { seed: m[1], names, rounds, themes } : null;
}

export function newSeed() {
  const letters = "abcdefghjkmnpqrstuvwxyz023456789"; // 32 characters
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => letters[x % 32]).join("");
}
