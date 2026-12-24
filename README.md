# Nun the Wiser

A free party game for 3 to 8 people in one room, each on their own phone. Every sister in the convent knows the secret word except one: an impostor in a borrowed habit.

One person sets up the game and shows a QR code. Everyone else scans it. The phones never communicate with each other: each one works out the same rounds from the link.

The full design is in [SPEC.md](SPEC.md).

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

One test compares fixed games with the results in `tests/recorded.json`. After deliberately changing the word lists, the cover stories or the calculations, update that file with `node tests/record.js`.

## Changing the words

The themes are in `content/themes.json` and the cover stories are in `content/stories.json`. Each theme needs 16 different words, and no word may appear in two themes. The advice on choosing words is in the Content section of [SPEC.md](SPEC.md).

## Licenses

- Code: MIT. See [LICENSE](LICENSE).
- Rules, themes, cover stories and art: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- The typeface in `fonts/` is Grenze Gotisch, copyright 2020 The Grenze Gotisch Project Authors, used under the SIL Open Font License 1.1. See `fonts/LICENSE-Grenze-Gotisch.txt`.
- `vendor/qrcode.mjs` is QR Code Generator for JavaScript, copyright 2009 Kazuhiko Arase, used under the MIT license.
