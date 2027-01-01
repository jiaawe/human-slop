# Human Slop

A daily trivia game where you prove you're a chatbot, not a human. A robot detective chases you through a comic-book city where every question is a new place with its own art style. Ten questions a day, new at 10am Singapore time. Free, no accounts, works on phones and computers.

To play on your own computer, open `index.html`.

## Add questions

Questions live in `data/bank/`, one file per round and one line per question. Day 1 uses the first line of every file, day 2 the second, and so on. `trick.js` uses five lines per day.

To add a day, add one line to the end of each file and five to `trick.js`. The shortest file decides how many days there are. After the last day, the game starts again from day 1.

| File | Round | Its own fields |
|---|---|---|
| `easy.js`, `hard.js` | Multiple choice | `q`, `opts` (right answer first, the game shuffles them) |
| `trick.js` | Trick or treat | `q`, `say` (the obvious answer), `trick` (`true` if it's wrong) |
| `pin.js` | Pin the country | `c`, a country from `data/names.js` |
| `thisorthat.js` | This or that | `q`, `opts`, `a` |
| `short.js`, `shorthard.js` | Short answer | `q`, `ok` (every accepted answer), `hint` |
| `squint.js` | Squint | `pic` (a drawing in `data/pictures.js`), `ok`, `guess` (five wrong robot guesses) |
| `letter.js` | One letter | `q`, `a` |
| `rare.js` | Rare one | `q`, `list` (from `data/names.js`), and `only` or `rule` to narrow it |

Every line also has:

- `why`: the answer in a sentence
- `fun`: a fun fact (not in `trick.js`)
- `src`: the source, as `["Wikipedia page", "words on that page"]` or a full web address. Players see it as "Check it"

Then run the check. It needs Python.

```
python tools/check.py
python tools/check.py --sources
```

The first finds missing fields, typos and bad answers. The second also opens every source page and looks for those words. It can't tell whether the fact itself is right, so read the page too.

## Settings

- **Launch date:** the first setting in `js/game.js`. It decides which date is day 1.
- **Preview a day:** add `?day=3` to the address. It only works on your own computer.

## Credits

- Country borders: [Natural Earth](https://www.naturalearthdata.com), public domain. Borders are simplified and aren't a statement about any dispute.
- Fonts: Bangers, Bowlby One, Limelight, Permanent Marker, Press Start 2P, Saira and Tektur, from Google Fonts.
- This is an unofficial fan project. Pokémon, Nintendo and other names belong to their owners, who have nothing to do with it.
