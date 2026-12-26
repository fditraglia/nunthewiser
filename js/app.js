import * as core from "./core.js";
import { windows, cardBack, smallBack, portrait } from "./art.js";
import qrcode from "../vendor/qrcode.mjs";

const app = document.getElementById("app");
const SAVE = "nunthewiser.game";
const SECRET_SECONDS = 5;

const SHORT = { escaped: "escaped", guessed: "guessed the secret", wrong: "guessed wrong", spoiled: "skipped" };
const LONG = {
  escaped: "The impostor escaped",
  guessed: "Caught, but guessed the secret",
  wrong: "Caught, and guessed wrong",
  spoiled: "Skipped, no points",
};

const STEPS = ["card", "play", "verdict", "guess", "reveal", "pointed"];

let content;
let game = null;   // what the link says: the same on every phone
// This phone only: { organizer, player, outcomes, step, result, pointed }. The last
// two describe the current round. Between the vote and the guess, result is "caught".
let mine = null;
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
  document.querySelector("dialog")?.remove();
  app.className = className;
  app.replaceChildren(...nodes.filter(Boolean));
  shownAt = performance.now();
  scrollTo(0, 0);
  const heading = app.querySelector("h1, h2");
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
  mine = { organizer, player: null, outcomes: [], step: "card", result: null, pointed: [] };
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
  const players = (list) => Array.isArray(list) && list.every((p) => old.names[p] !== undefined);
  if (!old || !Array.isArray(saved.outcomes) || saved.outcomes.length > old.rounds ||
      !saved.outcomes.every((o) => core.OUTCOMES.includes(o?.result) && players(o.pointed)) ||
      !(saved.player === null || old.names[saved.player] !== undefined)) return false;
  game = old;
  mine = { organizer: !!saved.organizer, player: saved.player, outcomes: saved.outcomes, step: "card", result: null, pointed: [] };
  if (STEPS.includes(saved.step) && players(saved.pointed)) {
    mine.step = saved.step;
    mine.result = saved.result;
    mine.pointed = saved.pointed;
  }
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
  return { card: cardScreen, play: playScreen, verdict: verdictScreen, guess: guessScreen, reveal: revealScreen, pointed: pointedScreen }[mine.step]();
}

// ---- Screens ----

function title() {
  show("title",
    h("h1", {}, "Nun the Wiser"),
    windows(),
    h("div", { className: "center" },
      h("p", { className: "tagline" }, "There’s an impostor hiding in the convent."),
      h("p", { className: "quiet" }, "A party game for 3–8 players")),
    h("div", { className: "stack" },
      button("Enter the convent", () => setUp(), "main"),
      button("How to play", () => howTo(title))));
}

function badLink() {
  show("",
    h("h1", {}, "This link does not work"),
    h("p", {}, "Part of it may be missing. Scan the code again, or ask for the link to be sent again."),
    button("Continue", () => {
      history.replaceState(null, "", location.pathname + location.search);
      open();
    }));
}

function howTo(back) {
  const item = (...parts) => h("li", {}, ...parts);
  show("rules",
    h("h1", {}, "How to play"),
    h("p", { className: "lead" }, "You are all nuns, except for one impostor."),
    h("p", {}, "The nuns know the secret. The impostor doesn’t."),
    h("ul", {},
      item(h("strong", {}, "Nuns:"), " find the impostor."),
      item(h("strong", {}, "Impostor:"), " pass as a nun, and try to work out the secret.")),
    h("h2", {}, "Setup"),
    h("p", {}, "Everyone needs a phone. One person taps “Enter the convent” and types in the players’ names. Everyone else scans the QR code with their phone’s camera, then taps their own name. The phones are not linked, so everyone taps through each round on their own phone."),
    h("h2", {}, "Each round"),
    h("ol", {},
      item("Look at your card. If you are a nun, it shows the secret. If not, it says that you are the impostor."),
      item("Everyone sees the same list. The secret is one of the 16 things on it."),
      item("Take turns giving a clue to the secret. A clue is a single word. With 3 or 4 players, go around twice. You can’t repeat a clue or use any form of a word on the list."),
      item("Discuss who the impostor is. On the count of three, everyone points at one person."),
      item("The person with the most votes says truthfully whether they are a nun or the impostor. If there is a tie for the most votes, the impostor escapes."),
      item("If the impostor is caught, they get one guess at the secret.")),
    h("p", {}, "Nuns, be careful: if your clue is too obvious, the impostor will guess the secret. If it is too vague, the others will think the impostor is you."),
    h("h2", {}, "Example"),
    h("p", {}, "The list is Animals, and the secret is ", h("em", {}, "penguin"), "."),
    h("p", {}, "Ana says “cold.” Ben says “swim.” Cara says “feathers.” Dan says “cute.” Eve says “ice.”"),
    h("p", {}, "“Cute” could describe almost any animal, so everyone else points at Dan. Dan is the impostor. But a cold animal with feathers that swims must be a penguin, so Dan guesses the secret and gets 1 point. Ana, Ben, Cara and Eve get 1 point each for pointing at Dan."),
    h("h2", {}, "Points"),
    h("ul", {},
      item("Each nun who pointed at the impostor: 1 point, even if the impostor escapes."),
      item("The impostor escapes: 2 points for the impostor."),
      item("The impostor is caught but guesses the secret: 1 point for the impostor.")),
    h("p", {}, "The most points at the end wins."),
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
  const more = h("details", { open: false });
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
    all.textContent = draft.themes.size < boxes.length ? "Select all" : "Clear all";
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
      more.open = true;
      themeError.textContent = "Choose at least one theme.";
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

  more.append(
    h("summary", {}, "Rounds and themes"),
    h("div", { className: "row" }, h("label", { htmlFor: "rounds" }, "Number of rounds"), rounds),
    h("div", { className: "row" }, h("h2", {}, "Themes"), all),
    h("div", { className: "themes" }, content.themes.map((t, i) => h("label", {}, boxes[i], t.name))),
    themeError);
  show("",
    h("h1", {}, "Who is playing?"),
    nameList, nameError, add, more,
    button("Next", done, "main"),
    button("Back", () => (from ? resume() : title()), "link"));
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
    h("p", {}, "Everyone else, scan this with your phone’s camera."),
    code, copy, address,
    button("Everyone has joined", whichScreen, "main"),
    mine.player === null && button("Change the names", () => setUp(game), "link"));
}

function whichScreen() {
  show("",
    h("h1", {}, "Which sister are you?"),
    h("div", { className: "stack" },
      game.names.map((_, i) => button(sister(i), () => { mine.player = i; save(); resume(); }))),
    mine.organizer && button("Show the code again", joinScreen, "link"));
}

// ---- One round, step by step ----

function go(step, changes = {}) {
  Object.assign(mine, { step }, changes);
  save();
  resume();
}

function record(result, pointed = []) {
  mine.outcomes.push({ result, pointed });
  go("card", { result: null, pointed: [] });
}

// Undoes one tap. From the start of a round it returns to the end of the one before.
function goBack() {
  if (mine.step === "card") {
    const last = mine.outcomes.pop();
    return last.result === "spoiled" ? go("play") : go("pointed", last);
  }
  go({ play: "card", verdict: "play", guess: "verdict", reveal: mine.result === "escaped" ? "verdict" : "guess", pointed: "reveal" }[mine.step]);
}

const canGoBack = () => mine.step !== "card" || mine.outcomes.length > 0;

const bar = () => h("div", { className: "bar" },
  canGoBack() ? button("Back", goBack, "link") : h("span"),
  h("span", {}, `Round ${round()} of ${game.rounds}`),
  button("Help!", helpScreen, "link"));

const info = () => core.roundInfo(game, content, round());

// A card that turns over when tapped, and turns itself back. The secret is on
// the page only while the card is face up.
function secretCard(r, small, onSeen) {
  const face = h("span", { className: "face" });
  const card = h("button", { type: "button", className: small ? "card small" : "card", onclick: () => { if (performance.now() - shownAt > 350) up ? hide() : reveal(); } },
    h("span", { className: "turn" }, h("span", { className: "back" }, small ? smallBack() : cardBack()), face));
  let up = false, timer;
  function hide() {
    clearTimeout(timer);
    up = false;
    face.replaceChildren();
    card.classList.remove("up");
    card.setAttribute("aria-label", "Your card, face down. Tap to turn it over.");
  }
  function reveal() {
    up = true;
    const lines = r.impostor === mine.player
      ? ["You are the", "impostor"]
      : ["The secret is", r.word];
    face.replaceChildren(h("span", {}, lines[0]), h("strong", {}, lines[1]));
    if (!small) face.prepend(portrait(r.impostor === mine.player));
    card.classList.add("up");
    card.removeAttribute("aria-label");
    timer = setTimeout(hide, SECRET_SECONDS * 1000);
    onSeen?.();
  }
  hide();
  hideSecret = hide;
  return card;
}

const wordBoard = (r) => h("section", { className: "board" },
  h("h2", {}, r.theme),
  h("ul", {}, r.words.map((w) => h("li", {}, w))));

function cardScreen() {
  const ready = button("Got it", () => go("play"), "main");
  ready.disabled = true;
  show("",
    bar(),
    h("h1", { className: "center" }, `${sister(mine.player)}, peek at your card`),
    secretCard(info(), false, () => { ready.disabled = false; }),
    ready);
}

function playScreen() {
  const r = info();
  const twice = core.timesAround(game.names.length) === 2;
  show("play",
    bar(),
    wordBoard(r),
    h("p", { className: "starts" }, `${sister(r.starter)} starts. Go around ${twice ? "twice" : "once"}.`),
    h("div", { className: "bottom" }, secretCard(r, true), button("We’ve voted", () => go("verdict"), "main")));
}

function verdictScreen() {
  show("",
    bar(),
    h("h1", {}, "Was the impostor caught?"),
    h("div", { className: "stack" },
      button("Yes", () => go("guess", { result: "caught" })),
      button("No, or it was a tie", () => go("reveal", { result: "escaped" }))));
}

function guessScreen() {
  show("guess",
    bar(),
    h("h1", {}, "Impostor, guess out loud"),
    wordBoard(info()),
    button("Reveal the secret", () => go("reveal"), "main"));
}

function revealScreen() {
  const r = info();
  show("",
    bar(),
    h("section", { className: "paper" },
      h("h1", {}, `${sister(r.impostor)} was the impostor!`),
      h("p", {}, "The secret was ", h("strong", {}, r.word))),
    mine.result === "escaped"
      ? button("Next", () => go("pointed"), "main")
      : h("div", { className: "stack" },
        h("h2", {}, "Was the guess right?"),
        button("Yes", () => go("pointed", { result: "guessed" })),
        button("No", () => go("pointed", { result: "wrong" }))));
}

function pointedScreen() {
  const label = round() === game.rounds ? "See who won" : "Next round";
  show("", bar(), whoPointed(info().impostor, mine, label, () => record(mine.result, mine.pointed)));
}

// Asks which nuns pointed at the impostor, and keeps the answer in outcome.pointed.
// A caught impostor had votes, so then at least one name is needed to continue.
function whoPointed(impostor, outcome, label, done) {
  const escaped = outcome.result === "escaped";
  const next = button(label, done, "main");
  const nuns = game.names.map((name, i) => {
    if (i === impostor) return null;
    const nun = button(name, () => {
      outcome.pointed = outcome.pointed.includes(i) ? outcome.pointed.filter((p) => p !== i) : [...outcome.pointed, i].sort((a, b) => a - b);
      save();
      update();
    });
    const update = () => {
      nun.setAttribute("aria-pressed", outcome.pointed.includes(i));
      next.disabled = !escaped && outcome.pointed.length === 0;
    };
    update();
    return nun;
  });
  return h("div", { className: "stack" },
    h("h1", {}, `Who pointed at ${sister(impostor)}?`),
    h("p", {}, `Tap everyone who did.${escaped ? ` If nobody did, tap “${label}.”` : ""}`),
    h("div", { className: "nuns" }, nuns.filter(Boolean)),
    next);
}

function helpScreen() {
  show("",
    h("h1", {}, "Help!"),
    h("div", { className: "stack" },
      button("How to play", () => howTo(helpScreen)),
      button("What’s the score?", scoresScreen),
      button("Someone gave the secret away", () => ask(
        "Skip this round? Nobody gets any points. Everyone needs to do this on their own phone.",
        ["Skip this round", () => record("spoiled"), "main"],
        ["Cancel"])),
      button("My phone is on the wrong round", () => ask(
        "If your phone is ahead, tap Back until it matches the others. If it is behind, keep going, and answer for each round as the others did.",
        ["OK", resume, "main"])),
      button(`I’m not ${sister(mine.player)}`, whichScreen),
      leaveButton()),
    button("Back to the game", resume, "main"));
}

const leaveButton = () => button("Leave this game", () => ask(
  "Leave this game? This phone will forget the game and its scores.",
  ["Leave", () => { forget(); title(); }, "main"],
  ["Cancel"]));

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
      ...core.OUTCOMES.map((x) => [LONG[x], () => changeResult(i, x)]),
      ["Cancel", null, "link"]), "link");
    const right = o.pointed.length ? `Right: ${inWords(o.pointed.map((p) => game.names[p]))}` : "Nobody was right";
    change.append(
      h("span", {}, `${i + 1}. ${game.names[r.impostor]}, ${r.word}`,
        o.result !== "spoiled" && h("span", { className: "right quiet" }, right)),
      h("span", {}, SHORT[o.result]));
    return h("li", {}, change);
  });

  show("",
    h("h1", {}, heading),
    h("section", { className: "paper" }, h("table", {}, h("tbody", {}, ranked.map(([p, i]) =>
      h("tr", {}, h("th", { scope: "row" }, sister(i)), h("td", {}, String(p))))))),
    !over && button("Back to the game", resume, "main"),
    over && (mine.organizer
      ? button("New game", () => setUp(game), "main")
      : h("p", {}, "To play again, scan the new code from the person who set up this game.")),
    past.length > 0 && h("details", {}, h("summary", {}, "Change a result"), h("ul", { className: "past" }, past)),
    over && button("Back", goBack, "link"),
    over && leaveButton());
}

// Corrects an earlier round. Nothing changes until the names are saved.
function changeResult(i, result) {
  const finish = (outcome) => { mine.outcomes[i] = outcome; save(); scoresScreen(); };
  if (result === "spoiled") return finish({ result, pointed: [] });
  const outcome = { result, pointed: mine.outcomes[i].pointed };
  show("",
    h("p", { className: "quiet" }, `Round ${i + 1}`),
    whoPointed(core.roundInfo(game, content, i + 1).impostor, outcome, "Save", () => finish(outcome)),
    button("Cancel", scoresScreen, "link"));
}

// ---- Start ----

document.addEventListener("visibilitychange", () => hideSecret());
addEventListener("pagehide", () => hideSecret());
addEventListener("blur", () => hideSecret());

try {
  const reply = await fetch("content/themes.json");
  if (!reply.ok) throw new Error(`themes.json: ${reply.status}`);
  content = { themes: await reply.json() };
  addEventListener("hashchange", open);
  open();
} catch (error) {
  console.error(error);
  show("", h("h1", {}, "The game did not load"), h("p", {}, "Check your connection, then try again."),
    button("Try again", () => location.reload(), "main"));
}
