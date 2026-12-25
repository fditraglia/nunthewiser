# Nun the Wiser

There's an impostor hiding in the convent. A party game for 3–8 players, each with a phone.

You are all nuns, except for one impostor. The nuns know the secret. The impostor doesn't. The full rules are in the game, under "How to play".

## How it works

One person enters the players' names and shows a QR code, and everyone else scans it. There is no server, and the phones never communicate. The code contains the names, the number of rounds, the themes and a random game number. From these, every phone calculates the same words, impostors and starting players. Each phone keeps its own copy of the scores, based on what its owner taps.

`js/core.js` holds everything the phones must agree on, and `js/app.js` holds the screens.

## Design rules

- Each screen has one instruction and one main button.
- During a round, show only what players need at that moment and cannot already know. Everything else belongs in "How to play" or behind "Help!".
- Do not add anything unimportant that looks important.
- The impostor's phone must look the same as everyone else's, apart from the front of the card. There are only two card fronts, a normal nun and the nun with the mustache, so that nobody looks for a meaning in them. No sound or vibration.
- Black table, white cards, one red. The joke is always the bad disguise, never faith or prayer.
- No tracking, no accounts, and nothing loaded from other sites.

## Changing the words

The themes are in `content/themes.json`. Each theme needs 16 different entries, and no entry may appear in two themes.

Call the entry that the nuns know "the secret", not "the word", because many entries are names or titles.

A good entry is one that nearly everyone knows, that suggests at least six different one-word clues, and whose clues also fit a few other entries in the same theme. Avoid entries that are so close to another that no clue separates them, and entries that every natural clue gives away.

## Running it on your own computer

There is nothing to build or install. From this folder, run:

```
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Tests

The tests need Node.js 22 or later:

```
npm test
```

One test compares fixed games with the results in `tests/recorded.json`. After deliberately changing the word lists or the calculations, update that file with `node tests/record.js`.

## Not built yet

- Playing offline once the page has loaded.
- Keeping each version online at its own address, so that an update never disrupts a game in progress. Until then, avoid updating the site while people are playing.

## Licenses

- Code: MIT. See [LICENSE](LICENSE).
- Rules, themes and art: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- The typeface in `fonts/` is Grenze Gotisch, copyright 2020 The Grenze Gotisch Project Authors, used under the SIL Open Font License 1.1. See `fonts/LICENSE-Grenze-Gotisch.txt`.
- `vendor/qrcode.mjs` is QR Code Generator for JavaScript, copyright 2009 Kazuhiko Arase, used under the MIT license.
