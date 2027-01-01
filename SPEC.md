# Human Slop: game spec

A daily trivia game set in a city for robots only. You're a human in a cardboard box, so you have to answer like a chatbot while a robot detective in a grey hat and coat follows you around.

- Right answers are machine-like, so they push you towards **AI** (artificial intelligence).
- Wrong answers expose you as **HI** (human intelligence), and the detective zaps, slops or bonks you.
- A suspicion bar starts at 50% and moves with every answer. It always ends on your exact human percentage.

Status: playable, with 30 days of questions. How to add questions is in [README.md](README.md).

## The daily game

- 10 rounds, 0 to 100 points each, 1,000 in total. The total is shown as a split, such as "73% AI, 27% HI".
- Same 10 for everyone. New set at 10am Singapore time (02:00 UTC).
- 30 seconds per round, 40 for Pin the country, 45 for Trick or treat and Squint. Speed earns nothing, so the clock only stops people looking things up.
- About 5 minutes in total.
- Quit any time, with the button, Escape or the phone's back button. Today's game keeps its score and the time left on the clock. Leftovers start over.

| # | Round | Difficulty |
|---|---|---|
| 1 | Multiple choice | Easy |
| 2 | Trick or treat | Easy to medium |
| 3 | Pin the country | Medium |
| 4 | This or that | Medium |
| 5 | Short answer | Medium |
| 6 | Squint | Medium |
| 7 | One letter | Medium |
| 8 | Multiple choice | Hard |
| 9 | Rare one | As hard as you make it |
| 10 | Short answer | Hard |

## The city

Twelve comic panels on one big page. The camera really travels from one to the next, and the characters take on each panel's art style as they cross into it.

| Stop | Art style | How you get there |
|---|---|---|
| Home | Night city | |
| 1 | Film noir | Drop by umbrella |
| 2 | Woodblock print | Parkour |
| 3 | Synthwave | Climb |
| 4 | Pop art | Trampolines |
| 5 | Cut paper | Rocket |
| 6 | Pixel art | Zip line |
| 7 | Art deco | Train roof |
| 8 | Blueprint | Trapdoor |
| 9 | Crystal mine | Mine cart |
| 10 | Blacklight mushrooms | Vines |
| Result | Police station | Walk, in handcuffs if suspicion is above 58% |

- Questions come first: one dark panel with white text everywhere. The place only colours the border and label.
- Nothing big moves while you read. Tap, Space or Enter skips a journey.
- Long "by game" sessions loop through stops 1 to 10.

## Rounds and scoring

| Round | How it plays | Points |
|---|---|---|
| Multiple choice | 4 options, two goes | 100 first go, 40 second go |
| Trick or treat | 5 cards. Each shows a question and its obvious answer. Is the obvious answer wrong (trick) or right (treat)? | 20 per card |
| Pin the country | Zoom and drag the map, tap a country (it turns red), lock it in | 100 if right. Otherwise up to 55, fading with the distance between borders: about 39 at 500 km, 20 at 1,500 km |
| This or that | "Are hyenas dogs, cats or neither?" | 100 or 0 |
| One letter | The answer is a single letter ("Which vitamin helps you see in low light?") | 100 first go, 50 second go |
| Short answer | Type it. Unlimited tries until the clock ends | 100, or 60 after using the hint |
| Squint | An object, zoomed in far too much, in black and white and tilted. A robot is confidently wrong about it. Each zoom out or wrong guess costs points | 100, 80, 60, 40, 20 |
| Rare one | Name anything in a set. Rarer answers score more | 20, 40, 60, 80, 100 |

Distance formula: `55 * exp(-km / 1500)`.

### Rare one: fixed sets only

Every prompt filters a list we already hold, so every valid answer is known in advance. Good sets: countries, capitals, chemical elements, planets and moons, Olympic sports, currencies.

With no server we can't measure what other players answered. Rarity is a tier we assign by hand. For countries, start from Wikipedia page views and adjust by feel.

### Autocorrect

1. Ignore case, accents, punctuation and a leading "the".
2. Check for an exact match, including other names (Swaziland, Czech Republic).
3. Otherwise allow typos by word length: none up to 4 letters, 1 up to 7, 2 for longer.
4. If two answers are equally close, don't guess. Ask again.
5. Match against the whole set, not only the right answers. Otherwise "Australia" gets corrected to "Austria".

## Results

- The AI/HI split, a rank, the total out of 1,000, and the points for each round.
- Days in a row, days played, best and average.
- Copy button that shares the score without spoiling answers.
- Countdown to the next 10am.

| % AI | Rank |
|---|---|
| 0 to 19 | Pure human slop |
| 20 to 39 | Obviously human |
| 40 to 59 | Human with wifi |
| 60 to 79 | Convincing chatbot |
| 80 to 100 | Artificial intelligence |

## Past questions ("Leftovers")

- By day: replay a full set.
- By game: play one round type from every past day, back to back.
- Optional no-timer switch.
- Past plays never change today's score or your streak.

## Saved in the browser

localStorage only, no accounts: finished days and scores, unfinished game, streak, no-timer setting. Clearing the browser clears it all.

## Question rules

- Would someone in Singapore, Brazil and Poland all have a fair chance? If not, cut it.
- No "this year" or "current" questions. They go wrong in the archive.
- Every question needs a source link and a one-line explanation.
- Leave out for now: literature, song lyrics, film quotes, Singapore-only questions.

- Pokémon, games and tech are welcome, spread thinly enough that nobody needs to be a fan.

## How it's built

- Plain HTML, CSS and JavaScript. No framework or build step.
- `data/bank/` holds the questions, one file per round. `data/names.js` holds the Rare one lists and the names autocorrect knows. `data/pictures.js` holds the Squint drawings and `data/map.js` the borders.
- `js/city.js` draws the twelve panels, `js/cast.js` the two characters, `js/moves.js` the journeys. `js/stage.js` runs the camera and layout, `js/atlas.js` is the map and `js/game.js` holds the rounds, points and saving.
- The launch date is the first setting in `js/game.js`: 25 December 2026 for now, so there are leftovers to try. Change it before launch, because it decides which day is Day 1.
- When the days run out, they start again from Day 1.
- `?day=3` on the end of the address previews a day, on your own computer only.
- Animations switch off for people who set their device to reduce motion.
- The browser works out the day number from UTC, so everyone switches at the same moment whatever their timezone.
- The map uses Natural Earth borders (public domain), simplified to about 4 km. `tools/make_map.py` rebuilds it.
- Run `python tools/check.py` after editing questions. It checks the rounds, answers and country lists.
- Hosted on GitHub Pages from a public repository.

Known gap: upcoming days sit in the public files, so someone technical could find them. That's fine for a game with no leaderboard.

## Left to do

1. Set the launch date before telling people about it.
2. Write more days before the 30 run out.
