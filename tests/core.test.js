import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as core from "../js/core.js";

const read = (f) => JSON.parse(readFileSync(new URL(`../content/${f}.json`, import.meta.url)));
const content = { themes: read("themes") };
const NAMES = ["Ana", "Ben", "Cara", "Dan", "Eve", "Finn", "Gita", "Hugo"];
const ALL = content.themes.map((_, i) => i);
const game = (i, players = 5, rounds = 16, themes = ALL) =>
  ({ seed: `test${i}`, names: NAMES.slice(0, players), rounds, themes });
const play = (g) => Array.from({ length: g.rounds }, (_, r) => core.roundInfo(g, content, r + 1));

// Chi-square statistic for equal frequencies.
const chi2 = (counts) => {
  const n = counts.reduce((a, b) => a + b, 0), e = n / counts.length;
  return counts.reduce((s, c) => s + (c - e) ** 2 / e, 0);
};
// Upper 0.1% points of chi-square, by degrees of freedom.
const CRIT = { 2: 13.82, 3: 16.27, 4: 18.47, 5: 20.52, 6: 22.46, 7: 24.32, 15: 37.70 };

test("content: 16 different words per theme, no word in two themes", () => {
  const all = [];
  for (const t of content.themes) {
    assert.equal(t.words.length, 16, t.name);
    all.push(...t.words.map((w) => w.toLowerCase()));
  }
  assert.equal(new Set(all).size, all.length);
  assert.equal(new Set(content.themes.map((t) => t.id)).size, content.themes.length);
});

test("phones that open the same link agree on every round", () => {
  for (let i = 0; i < 2000; i++) {
    const themes = ALL.filter((t) => (i * 7 + t * 3) % 5 !== 0);
    const g = game(i, 3 + (i % 6), 1 + (i % 16), themes);
    const phone = core.decodeGame(`#${core.encodeGame(g)}`, content.themes.length);
    assert.deepEqual(phone, g);
    // This phone works backward from the last round; order must not matter.
    const backward = Array.from({ length: g.rounds }, (_, r) =>
      core.roundInfo(phone, content, g.rounds - r)).reverse();
    assert.deepEqual(backward, play(g));
  }
});

test("each round is valid, and words never repeat within a game", () => {
  for (let i = 0; i < 1000; i++) {
    const themes = i % 4 === 0 ? [i % ALL.length] : ALL.filter((t) => (t + i) % (1 + (i % 6)) === 0);
    const g = game(i, 3 + (i % 6), 16, themes);
    const names = new Set(themes.map((t) => content.themes[t].name));
    const rounds = play(g);
    for (const r of rounds) {
      assert.ok(names.has(r.theme));
      assert.ok(r.words.includes(r.word));
      assert.ok(Number.isInteger(r.impostor) && r.impostor >= 0 && r.impostor < g.names.length);
      assert.ok(Number.isInteger(r.starter) && r.starter >= 0 && r.starter < g.names.length);
    }
    assert.equal(new Set(rounds.map((r) => r.word)).size, 16);
  }
});

test("impostors and starters are spread evenly and are independent", () => {
  for (let players = 3; players <= 8; players++) {
    const imp = Array(players).fill(0), start = Array(players).fill(0);
    let both = 0, repeat = 0, n = 0;
    for (let i = 0; i < 3000; i++) {
      const rounds = play(game(i, players));
      rounds.forEach((r, k) => {
        imp[r.impostor]++; start[r.starter]++; n++;
        if (r.impostor === r.starter) both++;
        if (k && r.impostor === rounds[k - 1].impostor) repeat++;
      });
    }
    assert.ok(chi2(imp) < CRIT[players - 1], `impostor, ${players} players`);
    assert.ok(chi2(start) < CRIT[players - 1], `starter, ${players} players`);
    const p = 1 / players;
    const z = (x, m) => Math.abs(x - m * p) / Math.sqrt(m * p * (1 - p));
    assert.ok(z(both, n) < 3.5, "impostor also starts");
    assert.ok(z(repeat, n * 15 / 16) < 3.5, "same impostor twice in a row");
  }
});

test("words are spread evenly over their positions in the displayed list", () => {
  const first = Array(16).fill(0), second = Array(16).fill(0);
  for (let i = 0; i < 20000; i++) {
    const [a, b] = play(game(i, 4, 2, [i % ALL.length]));
    first[a.words.indexOf(a.word)]++;
    second[b.words.indexOf(b.word)]++;
  }
  assert.ok(chi2(first) < CRIT[15]);
  assert.ok(chi2(second) < CRIT[15]);
});

test("scores follow the rules, for every result and every set of nuns who were right", () => {
  const g = game(1, 4, 2);
  const imp = play(g).map((r) => r.impostor);
  const forImpostor = { escaped: 2, guessed: 1, wrong: 0, spoiled: 0 };
  const possible = (i) => core.OUTCOMES.flatMap((result) => Array.from({ length: 16 }, (_, set) =>
    ({ result, pointed: [0, 1, 2, 3].filter((p) => p !== imp[i] && (set >> p) % 2 === 1) })));
  const expect = (outcomes) => [0, 1, 2, 3].map((p) => outcomes.reduce((sum, o, i) =>
    sum + (p === imp[i] ? forImpostor[o.result] : Number(o.result !== "spoiled" && o.pointed.includes(p))), 0));
  for (const a of possible(0)) for (const b of possible(1)) {
    assert.deepEqual(core.scores(g, content, [a, b]), expect([a, b]));
  }
  assert.deepEqual(core.scores(g, content, []), [0, 0, 0, 0]);
  assert.deepEqual(core.winners([3, 1, 3]), [0, 2]);
  assert.deepEqual(core.winners([0, 0, 0]), []);
});

test("names: unusual ones survive the link, bad ones are refused", () => {
  const g = { seed: "abcd2345", names: ["Zoë, Jr.", "O'Brien", "<b>&#=%", "Ștefan", "李雷", "🐧"], rounds: 3, themes: [0, ALL.length - 1] };
  assert.deepEqual(core.decodeGame(core.encodeGame(g), ALL.length), g);
  assert.equal(core.nameProblem(["Ana", " ", "Cara"]).index, 1);
  assert.equal(core.nameProblem(["Ana", "Ben", "ana "]).index, 2);
  assert.equal(core.nameProblem(["Ana", "Ben", "Bartholomew III"]).index, 2);
  assert.equal(core.nameProblem(["Ana", "Ben", "Cara"]), null);
});

test("groups of 3 or 4 go around twice, and larger groups once", () => {
  assert.deepEqual([3, 4, 5, 6, 7, 8].map(core.timesAround), [2, 2, 1, 1, 1, 1]);
});

test("damaged links are refused", () => {
  const good = core.encodeGame(game(1, 3, 10));
  assert.ok(core.decodeGame(good, ALL.length));
  for (const bad of ["", "#", "hello", good.slice(0, 20), good.replace("r=10", "r=17"), good.replace("r=10", "r=0"),
    good.replace(/t=\w+/, "t=0"), good.replace(/t=\w+/, `t=${(2 ** ALL.length).toString(16)}`), good.replace("Ana", "Ben"),
    good.replace("Ana", "%E0%A4%A"), good.replace("Ana,", ""), `${core.encodeGame(game(1, 8, 10))},Ivy`]) {
    assert.equal(core.decodeGame(bad, ALL.length), null, bad);
  }
});

test("fixed games give the recorded results", () => {
  const recorded = JSON.parse(readFileSync(new URL("recorded.json", import.meta.url)));
  for (const { link, rounds } of recorded) {
    const g = core.decodeGame(link, content.themes.length);
    const now = play(g).map((r) => [r.theme, r.word, g.names[r.impostor], g.names[r.starter]]);
    assert.deepEqual(now, rounds);
  }
});
