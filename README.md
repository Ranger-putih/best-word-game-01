# Acrostic — Spell the Hidden Word

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ranger-putih/best-word-game-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ranger-putih/best-word-game-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01):
five clues, five first letters, one hidden word.

## The twist

Every round hides a word — LIGHT, OCEAN, MUSIC. Each of the five clues
wants a word of its own, and the first letters of those five words spell
the hidden word. The catch: the game never tells you the letter. Type a
word that fits the clue and the game answers on the spot:

- **Green** — the first letter matches. The letter locks into the hidden
  word (+100; the clue's own word is worth +150).
- **Amber** — a real word, but the wrong first letter. Good word, wrong
  letter: the clue still waits.
- **Red** — not in the word list. Try a common word.

Lock all five letters to reveal the hidden word (+200 round bonus). Three
rounds, fifteen clues, no timer — the game is a short, complete loop from
the how-to screen to the final score.

## How to play

Open `game/index.html` in desktop Chrome (or `node serve.ts` and open
http://localhost:8080/game/). No install, no network: every asset is a
local file, sounds are synthesized WebAudio.

| Action | Control |
| --- | --- |
| Type a word | Keyboard letters, or click the on-screen keyboard |
| Submit the word | ENTER (key or on-screen button) |
| Spend a hint (−25, reveals the first letter) | SPACE, or the on-screen HINT key |
| Choose a clue | ↑ / ↓, 1–5, or click the clue |
| Next round / play again | ENTER |
| Restart the whole game | R (round-end / final screens) |
| Mute | M (title screen) |

## Files

- `game/index.html` + `game/src/` — the game, split one job per file:
  `config.js` (palette + layout), `tuning.json` (rounds + scoring),
  `words.js` (validation word list), `logic.js` (rules, no DOM),
  `input.js` (keyboard + mouse), `render.js` (all drawing),
  `audio.js` (synth blips), `shots.js` (scripted screenshot scenes),
  `main.js` (boot).
- `main.ts` — the hand-in program (Node 22 stdlib): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json` via
  `vendor/makefun-game.ts` (copied from the kit, unchanged).
- `screenshots/` — 4 real renders of the game's own code: play (cover),
  how-to, round revealed, final score.
- `shots.json` — the `?shot=` scenes behind the screenshots.
