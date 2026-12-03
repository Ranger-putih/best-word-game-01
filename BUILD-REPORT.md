# BUILD REPORT — Acrostic (best-word-game-01, u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## Game
**Acrostic — Spell the Hidden Word.** Three rounds, one hidden word each
(LIGHT, OCEAN, MUSIC). Each round has five clues; the player types a word
that fits a clue, and its first letter must match the hidden word's letter
at that clue's place. Green locks the letter (+100; the clue's own word
+150), amber = a real word with the wrong first letter, red = not in the
word list. Lock all five letters to reveal the hidden word (+200 round
bonus, +50 more under the 2:00 par). Timer, 3 hints per round (SPACE or
HINT key, −25, reveals the first letter), on-screen QWERTY keyboard,
synth WebAudio blips (M mute on the title screen), no network, no timer
pressure beyond par. Max score 3,000.

## Files (all written in this session, inside the opening window)
- `game/index.html`, `game/src/config.js`, `tuning.json`, `words.js`
  (~600-word validation list), `logic.js` (pure rules, no DOM),
  `input.js` (keyboard + mouse + on-screen keyboard), `render.js` (all
  drawing), `audio.js` (synth blips), `shots.js` (scripted scenes),
  `main.js` (boot, `window.__shotReady` for staged shots)
- `main.ts` (root, Node 22 stdlib, via `buildDossier`), `serve.ts`,
  `shots.json`, `README.md` (3 live badges), `LICENSE` (MIT),
  `vendor/makefun-game.ts` (kit copy, unchanged)
- `screenshots/`: 1-play.jpg (cover), 2-howto.jpg, 3-round.jpg,
  4-final.jpg — 1280×720, real Chromium headless renders, each ≤256 KiB
- `mock-judge.md` — pairwise verdicts v1/v2/v3 (see below)

## Verification
- Logic tests (Node, /tmp/acrostic-test.mjs): all pass — exact/amber/
  invalid guesses, non-exact lock (+100), hint spend/refusals, full
  3-round playthrough 3,000, staged shots deterministic byte-for-byte.
- Interactive playtest (CDP, real key presses + mouse clicks, 22 checks):
  all pass — title → play → exact/amber/invalid → round end → round 2 →
  keyboard-click typing (OCTOPUS via mouse) → R restart on the round
  screen. **0 console errors.**
- main.ts 2× (different MAKEFUN_OUTPUT_DIR): **byte-identical**
  (dossier.json ~340 KB, < 1.5 MiB).
- Grep for network references in game/: **clean** (no http/https URLs).
- `makefun check` on the pushed commit: see the check result in the
  parent report (repo creation + push are the parent's browser step).

## Iterations (pairwise mock judge, mock-judge.md)
- v1: 0–3 vs Rung & Riddle / Broken Keys / Comma Chameleon — lost on
  visible systems (no timer, no hints, no keyboard).
- v2 (+timer, par bonus, hints, CASE framing): 1–2 — won vs Rung & Riddle.
- v3 (+on-screen keyboard): 1–2, both losses narrow at criterion 4/2
  (look distinctiveness, humour) — stopped here by design; the remaining
  gaps would need a re-skin or a rewrite of the game's voice.
- Bugs caught by testing (all fixed + re-verified): OCTOPUS missing from
  the word list; M/R shortcut keys ate the letters M and R mid-word
  (mute/restart now live only off the play screen); NEXT ROUND button
  label clipped; title footer overlapped the PLAY button; serve.ts 404 on
  directory URLs; headless viewport is 1280×520 at --window-size
  1280,720 (screenshots use --screenshot mode, playtests use 1280,920).

## Notes for the parent (submit step)
- **PENTING — repo hanya berisi file entri**: `game/`, `screenshots/`,
  `main.ts`, `vendor/`, `serve.ts`, `shots.json`, `README.md`, `LICENSE`,
  `mock-judge.md`, `BUILD-REPORT.md`. JANGAN push `kit/`, `kit.tar.gz`,
  `riset.md`, `competition.json`, `requirements.json`.
- Repo to create: `Ranger-putih/best-word-game-01` (public, after opening
  — opening was 3 Des 02:40 WIB, so any time now is fine). Set About
  after the first commit (website = bounty URL, topics makefun,
  word-game, acrostic). No `.makefun/freshness.json` in the repo.
- **JANGAN submit dari sesi ini** — submit menunggu persetujuan Gilang.
  Target submit sebelum R2 (5 Des 18:53 WIB); tenggat keras 7 Des 03:00 WIB.
  Submit WITH --keypair (escrow funded).
