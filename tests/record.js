// Rewrites recorded.json. Run this only after deliberately changing the content
// or the calculations: node tests/record.js
import { readFileSync, writeFileSync } from "node:fs";
import * as core from "../js/core.js";
const read = (f) => JSON.parse(readFileSync(new URL(`../content/${f}.json`, import.meta.url)));
const content = { themes: read("themes"), stories: read("stories") };
const links = [
  "g=convent2&r=10&t=fffff&p=Ana,Ben,Cara,Dan",
  "g=habits77&r=16&t=40000&p=Ana,Ben,Cara",
  "g=sneakers&r=16&t=1f&p=Ana,Ben,Cara,Dan,Eve,Finn,Gita,Hugo",
];
const out = links.map((link) => {
  const g = core.decodeGame(link, content.themes.length);
  const rounds = Array.from({ length: g.rounds }, (_, i) => {
    const r = core.roundInfo(g, content, i + 1);
    return [r.theme, r.word, g.names[r.impostor], g.names[r.starter], r.story];
  });
  return { link, rounds };
});
writeFileSync(new URL("recorded.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
