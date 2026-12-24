import * as core from "./core.js";
import { nuns } from "./art.js";
import qrcode from "../vendor/qrcode.mjs";

const app = document.getElementById("app");
const SAVE = "nunthewiser.game";
const TAP = "nunthewiser.tap";
const SECRET_SECONDS = 5;

const SHORT = { escaped: "escaped", guessed: "guessed the word", wrong: "guessed wrong", spoiled: "spoiled" };
const LONG = {
  escaped: "The impostor escaped",
  guessed: "Caught, but guessed the word",
  wrong: "Caught, and guessed wrong",
  spoiled: "Round spoiled, no points",
};

let content;
let game = null;   // what the link says: the same on every phone
let mine = null;   // this phone only: { organizer, player, outcomes, confessed }
let hideSecret = () => {};
let shownAt = 0;

// ---- Small helpers ----

// Builds an element. Text is always added as plain text, never as HTML.
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== "list") el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...children.flat().filter((c) => c !== null && c !== false));
  return el;
}

// Ignores a tap that arrives just after the screen changes, so a double tap
// cannot also press whatever appears in the same place.
const button = (label, action, className = "") =>
  h("button", { type: "button", className, onclick: () => { if (performance.now() - shownAt > 350) action(); } }, label);

function show(className, ...nodes) {
  hideSecret();
  hideSecret = () => {};
  document.querySelector("dialog")?.remove();
  app.className = className;
  app.replaceChildren(...nodes.filter(Boolean));
  shownAt = performance.now();
  scrollTo(0, 0);
  const heading = app.querySelector("h1");
  if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
}

function ask(text, ...choices) {
  const box = h("dialog", { onclose: () => box.remove() });
  const pick = (action) => () => { box.close(); action?.(); };
  box.append(h("div", { className: "stack" }, h("p", {}, text),
    ...choices.map(([label, action, className]) => button(label, pick(action), className))));
  document.body.append(box);
  shownAt = performance.now();
  box.showModal();
}

const sister = (i) => `Sister ${game.names[i]}`;
const inWords = (list) => list.length < 3 ? list.join(" and ") : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`;
const round = () => mine.outcomes.length + 1;
const finished = () => mine.outcomes.length >= game.rounds;

// ---- Saving ----

const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* private browsing: play on without saving */ } },
  remove(key) { try { localStorage.removeItem(key); } catch { /* as above */ } },
};

const save = () => store.set(SAVE, JSON.stringify({ link: core.encodeGame(game), ...mine }));

function begin(newGame, organizer) {
  game = newGame;
  mine = { organizer, player: null, outcomes: [], confessed: false };
  history.replaceState(null, "", `#${core.encodeGame(game)}`);
  save();
}

function forget() {
  game = mine = null;
  store.remove(SAVE);
  history.replaceState(null, "", location.pathname + location.search);
}

function restore() {
  let saved;
  try { saved = JSON.parse(store.get(SAVE)); } catch { return false; }
  const old = saved && core.decodeGame(saved.link, content.themes.length);
  if (!old || !Array.isArray(saved.outcomes) || saved.outcomes.length > old.rounds ||
      !saved.outcomes.every((o) => core.OUTCOMES.includes(o)) ||
      !(saved.player === null || old.names[saved.player] !== undefined)) return false;
  game = old;
  mine = { organizer: !!saved.organizer, player: saved.player, outcomes: saved.outcomes, confessed: !!saved.confessed };
  return true;
}

// Decides what to show when the page opens or its link changes.
function open() {
  const hash = location.hash.slice(1);
  const linked = hash ? core.decodeGame(hash, content.themes.length) : null;
  if (hash && !linked) return badLink();
  const resumed = restore();
  if (linked && !(resumed && core.encodeGame(game) === core.encodeGame(linked))) begin(linked, false);
  else if (!resumed) return title();
  else history.replaceState(null, "", `#${core.encodeGame(game)}`);
  resume();
}

function resume() {
  if (mine.player === null) return mine.organizer ? joinScreen() : whichScreen();
  if (finished()) return scoresScreen();
  return mine.confessed ? confessionScreen() : roundScreen();
}

// ---- Screens ----

function title() {
  show("",
    h("div", { className: "title" },
      nuns(),
      h("h1", {}, "Nun the Wiser"),
      h("p", {}, "A party game for 3 to 8 people in one room. Everyone knows the secret word except the impostor."),
      h("div", { className: "stack" },
        button("Open the convent", () => setUp(), "main"),
        button("How to play", () => howTo(title)))));
}

function badLink() {
  show("",
    h("h1", {}, "This link does not work"),
    h("p", {}, "Part of it may be missing. Scan the code again, or ask for the link to be sent again."),
    button("Go to the title screen", () => {
      history.replaceState(null, "", location.pathname + location.search);
      open();
    }));
}

function howTo(back) {
  show("",
    h("h1", {}, "How to play"),
    h("p", {}, "One of you is an impostor in a borrowed habit. Everyone else knows the secret word. Find the impostor without giving the word away."),
    h("ol", {},
      h("li", {}, "Look at your secret in private. It is either the secret word, which is one of the 16 on the list, or the news that you are the impostor."),
      h("li", {}, "The starting player reads the round number and theme aloud. If your phone shows something different, fix that first."),
      h("li", {}, "Going clockwise, each player says one word related to the secret word. Go around twice with 3 or 4 players, and once with 5 or more. The impostor has to bluff."),
      h("li", {}, "You may not repeat a clue or use a word that appears in the list. If you do, give another clue."),
      h("li", {}, "Discuss who the impostor is. Lying is allowed."),
      h("li", {}, "On a count of three, everyone points at a suspect other than themselves. The player with the most votes is accused. If there is a tie, everyone votes again between the tied players. If it is still a tie, the impostor escapes."),
      h("li", {}, "The accused says truthfully whether they are the impostor. If they are, they get one guess at the word, aloud. If they are not, the impostor has escaped."),
      h("li", {}, "Everyone taps Confess, then taps what happened.")),
    h("h2", {}, "Points"),
    h("ul", {},
      h("li", {}, "The impostor escapes: 2 for the impostor."),
      h("li", {}, "The impostor is caught but guesses the word: 1 for the impostor."),
      h("li", {}, "The impostor is caught and guesses wrong: 1 for everyone else.")),
    h("h2", {}, "If something goes wrong"),
    h("ul", {},
      h("li", {}, "If someone says the word aloud by accident, tap Confess and then “Round spoiled, no points”."),
      h("li", {}, "If your phone is behind, tap Confess and what happened until it catches up. If it is ahead, open Scores and tap “Go back a round”."),
      h("li", {}, "If you tapped the wrong result, open Scores and tap that round to change it.")),
    button("Back", back, "main"));
}

function setUp(from = null) {
  const draft = {
    names: from ? [...from.names] : ["", "", ""],
    rounds: from ? from.rounds : 10,
    themes: new Set(from ? from.themes : content.themes.keys()),
  };
  const nameList = h("div", { className: "stack" });
  const add = button("Add a player", () => { draft.names.push(""); drawNames(draft.names.length - 1); });
  const nameError = h("p", { className: "error", role: "alert" });
  const themeError = h("p", { className: "error", role: "alert" });

  function drawNames(focus = -1) {
    const removable = draft.names.length > core.LIMITS.minPlayers;
    nameList.replaceChildren(...draft.names.map((name, i) =>
      h("div", { className: "name" },
        h("input", {
          type: "text", value: name, autocomplete: "off", autocapitalize: "words", spellcheck: false,
          enterKeyHint: "next", placeholder: `Player ${i + 1}`, "aria-label": `Name of player ${i + 1}`,
          oninput: (e) => { draft.names[i] = e.target.value; nameError.textContent = ""; },
          onkeydown: (e) => {
            if (e.key !== "Enter" || e.isComposing) return;
            e.preventDefault();
            const inputs = nameList.querySelectorAll("input");
            if (inputs[i + 1]) inputs[i + 1].focus(); else e.target.blur();
          },
        }),
        removable && h("button", {
          type: "button", className: "link", "aria-label": `Remove player ${i + 1}`,
          onclick: () => { draft.names.splice(i, 1); nameError.textContent = ""; drawNames(); },
        }, "Remove"))));
    add.hidden = draft.names.length >= core.LIMITS.maxPlayers;
    if (focus >= 0) nameList.querySelectorAll("input")[focus].focus();
  }
  drawNames();

  const boxes = content.themes.map((t, i) => h("input", {
    type: "checkbox", checked: draft.themes.has(i),
    onchange: (e) => { draft.themes[e.target.checked ? "add" : "delete"](i); themeChange(); },
  }));
  const all = button("", () => {
    const tick = draft.themes.size < boxes.length;
    boxes.forEach((b, i) => { b.checked = tick; draft.themes[tick ? "add" : "delete"](i); });
    themeChange();
  }, "link");
  function themeChange() {
    all.textContent = draft.themes.size < boxes.length ? "Tick all" : "Untick all";
    themeError.textContent = "";
  }
  themeChange();

  const rounds = h("select", { id: "rounds", onchange: (e) => { draft.rounds = Number(e.target.value); } },
    Array.from({ length: core.LIMITS.maxRounds }, (_, i) => h("option", { value: i + 1, selected: i + 1 === draft.rounds }, String(i + 1))));

  function done() {
    const problem = core.nameProblem(draft.names);
    if (problem) {
      nameError.textContent = problem.message;
      nameList.querySelectorAll("input")[problem.index].focus();
      return;
    }
    if (draft.themes.size === 0) {
      themeError.textContent = "Tick at least one theme.";
      themeError.scrollIntoView({ block: "center" });
      return;
    }
    begin({
      seed: core.newSeed(),
      names: draft.names.map(core.cleanName),
      rounds: draft.rounds,
      themes: [...draft.themes].sort((a, b) => a - b),
    }, true);
    joinScreen();
  }

  show("",
    h("h1", {}, "Set up"),
    h("h2", {}, "Who is playing?"),
    nameList, nameError, add,
    h("div", { className: "row" }, h("label", { htmlFor: "rounds" }, h("h2", {}, "Number of rounds")), rounds),
    h("div", { className: "row" }, h("h2", {}, "Themes"), all),
    h("div", { className: "themes" }, content.themes.map((t, i) => h("label", {}, boxes[i], t.name))),
    themeError,
    button("Show the code", done, "main"),
    button("Back", () => (from ? resume() : title())));
}

function joinScreen() {
  const link = location.href;
  const qr = qrcode(0, "M");
  qr.addData(link);
  qr.make();
  const code = h("div", { className: "code" });
  code.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
  code.firstChild.setAttribute("role", "img");
  code.firstChild.setAttribute("aria-label", "QR code for joining the game");

  const address = h("p", { className: "address quiet", hidden: true }, link);
  const copy = button("Copy the link", async () => {
    try {
      await navigator.clipboard.writeText(link);
      copy.textContent = "Link copied";
    } catch {
      address.hidden = false; // copying is blocked, so show the link to copy by hand
    }
  });

  show("",
    h("h1", {}, "Join the convent"),
    h("p", {}, "Everyone else scans this code with their phone’s camera."),
    code, copy, address,
    button("Everyone has joined", whichScreen, "main"));
}

function whichScreen() {
  show("",
    h("h1", {}, "Which sister are you?"),
    h("div", { className: "stack" },
      game.names.map((_, i) => button(sister(i), () => { mine.player = i; save(); resume(); }))),
    button("How to play", () => howTo(whichScreen), "link"),
    mine.organizer && button("Show the code again", joinScreen, "link"));
}

function roundScreen() {
  const r = core.roundInfo(game, content, round());
  const twice = core.timesAround(game.names.length) === 2;
  show("round",
    h("div", { className: "row top" },
      button(`You are ${sister(mine.player)}`, whichScreen, "link"),
      button("Scores", scoresScreen, "link")),
    h("h1", {}, `Round ${r.round} of ${game.rounds}: ${r.theme}`),
    h("div", {},
      h("p", {}, h("strong", {}, `${sister(r.starter)} starts. Go around ${twice ? "twice" : "once"}.`)),
      h("p", { className: "quiet" }, "Start by reading out the round and theme.")),
    h("ul", { className: "words" }, r.words.map((w) => h("li", {}, w))),
    h("div", {}, h("div", {}, button("How to play", () => howTo(roundScreen), "link")), h("div", {}, tapChoice())),
    secretPanel(r));
}

function tapChoice() {
  const tap = store.get(TAP) === "1";
  return button(tap ? "Hold to see your secret instead" : "Can’t hold the button? Tap instead",
    () => { store.set(TAP, tap ? "0" : "1"); roundScreen(); }, "link");
}

function secretPanel(r) {
  const tap = store.get(TAP) === "1";
  const top = h("p"), bottom = h("p");
  const lines = r.impostor === mine.player
    ? ["You are the impostor,", "nun the wiser"]
    : ["The word is", r.word];
  let timer, visible = false;
  const hold = h("button", { type: "button", className: "hold" });

  function hide() {
    clearTimeout(timer);
    visible = false;
    top.textContent = "Your secret";
    bottom.textContent = "is hidden";
    hold.textContent = tap ? "Tap to show" : "Hold to show";
  }
  function reveal() {
    visible = true;
    [top.textContent, bottom.textContent] = lines;
    if (tap) {
      hold.textContent = "Tap to hide";
      timer = setTimeout(hide, SECRET_SECONDS * 1000);
    }
  }
  hide();
  hideSecret = hide;

  hold.addEventListener("contextmenu", (e) => e.preventDefault());
  if (tap) {
    hold.addEventListener("click", () => (visible ? hide() : reveal()));
  } else {
    const isKey = (e) => e.key === " " || e.key === "Enter";
    hold.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
    hold.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      hold.setPointerCapture(e.pointerId);
      reveal();
    });
    for (const end of ["pointerup", "pointercancel", "lostpointercapture", "blur"]) hold.addEventListener(end, hide);
    hold.addEventListener("keydown", (e) => { if (isKey(e)) { e.preventDefault(); if (!e.repeat) reveal(); } });
    hold.addEventListener("keyup", (e) => { if (isKey(e)) { e.preventDefault(); hide(); } });
  }

  const confess = button("Confess", () => ask(
    "Has the group finished accusing? If the impostor was caught, they guess the word before anyone taps Confess.",
    ["Confess", () => { mine.confessed = true; save(); confessionScreen(); }, "main"],
    ["Not yet"]), "main");
  return h("div", { className: "bottom" },
    h("div", { className: "secret" }, top, bottom),
    h("div", { className: "actions" }, hold, confess));
}

function confessionScreen() {
  const r = core.roundInfo(game, content, round());
  show("",
    h("h1", { className: "reveal" }, `${sister(r.impostor)} was really ${r.story}.`),
    h("p", { className: "reveal" }, `The word was ${r.word}.`),
    h("h2", {}, "What happened?"),
    h("div", { className: "stack" }, core.OUTCOMES.map((o) => button(LONG[o], () => {
      mine.outcomes.push(o);
      mine.confessed = false;
      save();
      resume();
    }))));
}

function scoresScreen() {
  const points = core.scores(game, content, mine.outcomes);
  const best = core.winners(points);
  const over = finished();
  const heading = !over ? "Scores"
    : best.length === 0 ? "Nobody scored"
    : best.length === 1 ? `${sister(best[0])} wins`
    : `${inWords(best.map(sister))} share the win`;
  const ranked = points.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);

  const past = mine.outcomes.map((o, i) => {
    const r = core.roundInfo(game, content, i + 1);
    const change = button("", () => ask(`What happened in round ${i + 1}?`,
      ...core.OUTCOMES.map((x) => [LONG[x], () => { mine.outcomes[i] = x; save(); scoresScreen(); }]),
      ["Cancel", null, "link"]), "link");
    change.append(h("span", {}, `Round ${i + 1}: ${game.names[r.impostor]}, ${r.word}`), h("span", {}, SHORT[o]));
    return h("li", {}, change);
  });

  const again = over && (mine.organizer
    ? button("New game", () => setUp(game), "main")
    : h("p", {}, "To play again, scan the new code from the person who set up this game."));

  show("",
    h("h1", {}, heading),
    h("table", {}, h("tbody", {}, ranked.map(([p, i]) =>
      h("tr", {}, h("th", { scope: "row" }, sister(i)), h("td", {}, String(p)))))),
    over && h("p", {}, "Compare your scores. If they differ, check the rounds below."),
    again,
    !over && button(`Back to round ${round()}`, resume, "main"),
    past.length > 0 && h("h2", {}, "Finished rounds"),
    past.length > 0 && h("p", { className: "quiet" }, "Tap a round to change what happened."),
    past.length > 0 && h("ul", { className: "past" }, past),
    past.length > 0 && button("Go back a round", () => ask(
      `Go back to round ${mine.outcomes.length}? You will need to tap what happened in that round again.`,
      ["Go back", () => { mine.outcomes.pop(); mine.confessed = false; save(); resume(); }, "main"],
      ["Cancel"])),
    button("Leave this game", () => ask(
      "Leave this game? This phone will forget the game and its scores.",
      ["Leave", () => { forget(); title(); }, "main"],
      ["Cancel"])));
}

// ---- Start ----

document.addEventListener("visibilitychange", () => hideSecret());
addEventListener("pagehide", () => hideSecret());
addEventListener("blur", () => hideSecret());

try {
  const [themes, stories] = await Promise.all(["themes", "stories"].map(async (name) => {
    const reply = await fetch(`content/${name}.json`);
    if (!reply.ok) throw new Error(name);
    return reply.json();
  }));
  content = { themes, stories };
  addEventListener("hashchange", open);
  open();
} catch (error) {
  console.error(error);
  show("", h("h1", {}, "The game did not load"), h("p", {}, "Check your connection, then try again."),
    button("Try again", () => location.reload(), "main"));
}
