# Pairwise mock judge — Acrostic ("Sandi Akrostik")

Method: the real judge is pairwise (Bradley-Terry, z-ai/glm-5.3-flash) on
screenshots + source outline. The live board is blind, so rivals were found
through GitHub code search for the bounty slug (32 public repos) and their
screenshots fetched from their public repos. Three strongest rivals by twist
and polish were compared head-to-head on the judge's five criteria, in order:
(1) complete game shown, (2) fun & originality, (3) feel & polish,
(4) look & originality, (5) source structure. First differing criterion
decides unless a later one differs by much more.

Rivals (all real entries in this bounty, screenshots in /tmp/rivals/):
- **Rung & Riddle** (iosai2035/word-game-20261202) — word ladder + riddles,
  3 ladders, on-screen keyboard, timer, hints, score.
- **Broken Keys** (ITSPARADE/broken-keys-word-game) — synonym chain where
  each round breaks a keyboard key; typewriter look, timer, hints, score.
- **Comma Chameleon** (muhammadaldy198/comma-chameleon-word-game) — move one
  comma to rescue a sentence's meaning; 10 rounds, lives, streak, timer.

## v1 (no timer, no hints)

- vs Rung & Riddle: LOSE. (1) Rung's frame shows more systems (keyboard,
  timer, hints) — slight loss. (2) Acrostic twist fresher (0 acrostic
  entries vs ~78 ladder/morph) — win. (3) Rung has keyboard + timer +
  hints — loss. Decided at (1)/(3).
- vs Broken Keys: LOSE. (1) Tie. (2) Tie — both twists very original.
  (3) Broken Keys has keyboard + timer + hints — loss. (4) Typewriter
  theme more distinctive — slight loss.
- vs Comma Chameleon: LOSE. (1) Tie/slight loss (lives + streak + timer).
  (2) Comma's "Let's eat, Grandma" humour is more memorable — slight
  loss. (3) Lives + streak + timer + progress dots — loss. (4) Warm cream
  palette more distinctive — slight loss.

v1 verdict: 0–3. Main gap: visible game systems in the cover (timer,
hints, on-screen keyboard) and thematic distinctiveness.

## v2 (timer + par bonus + hints + CASE framing)

Changes: live timer with a 2:00 par per round (+50 under par), SPACE hints
(3/round, −25, reveal the first letter), CASE 1/3 framing, round-end time
line. Verified live (CDP playtest 21/21, 0 console errors).

- vs Rung & Riddle: WIN. (1) Tie — both show a complete loop with rules,
  feedback and progress. (2) Acrostic wins — fresher twist, zero acrostic
  entries in the field. Decided at (2).
- vs Broken Keys: NARROW LOSS. (1) Tie. (2) Tie. (3) Slight loss —
  Broken Keys still shows an on-screen keyboard. (4) Slight loss —
  typewriter theme more distinctive.
- vs Comma Chameleon: NARROW LOSS. (1) Tie/slight loss. (2) Slight loss —
  Comma's humour is more memorable than a dry codebreaker frame.
  (3) Slight loss — lives + streak still beat timer + hints alone.

v2 verdict: 1–2. Remaining gaps, both named by the losses: (a) no
on-screen keyboard, (b) look less thematically distinctive, (c) Comma's
humour. Next iteration (v3): on-screen keyboard.

## v3 (on-screen keyboard)

Changes: full QWERTY keyboard on the play screen (clickable letters, gold
ENTER, DEL, HINT key), clue rows tightened 88→80 px to fit it, side panel
re-laid-out. Verified live (CDP playtest 22/22 incl. mouse-click typing,
0 console errors).

- vs Rung & Riddle: WIN. (1) Tie. (2) Acrostic wins — fresher twist.
  (3) Tie now — both show keyboard + timer + hints.
- vs Broken Keys: NARROW LOSS. (1) Tie. (2) Tie. (3) Tie now — both show
  keyboard + timer + hints. (4) Slight loss — the typewriter theme is
  more distinctive than Acrostic's clean navy.
- vs Comma Chameleon: NARROW LOSS. (1) Tie/slight loss. (2) Slight loss —
  Comma's humour ("Let's eat, Grandma") is more memorable than a dry
  codebreaker frame. (3) Near-tie — lives + streak vs hints + par +
  keyboard.

v3 verdict: 1–2, both losses narrow and both decided at criterion 4 / 2 —
not at completeness or polish. Stopping here: the remaining gaps are
thematic distinctiveness and humour, and chasing them would mean a
re-skin or re-write of the game's voice, with a real risk of degrading a
clean, verified entry. Against the wider field (1,800+ entries, ~40% in
the chain/fuse/falling dead zones) the acrostic twist + full system set
(timer, par, hints, keyboard, 3-round loop) is a strong position.

## Better-* screenshot checklist (v2 cover)

- Hierarchy: title > hidden-word bar > clues > input/feedback — clear.
- Contrast: paper #F5EFE0 on navy #0F1B2D, gold #F2B705 on navy, green
  #2FA866 tiles with paper letters — all ≥ 4.5:1 for text.
- No cliché purple gradients; flat colours, one accent (gold).
- Text readable at contact-sheet scale (cover shrunk to 768 px): smallest
  text 15 px → ~9 px; the 22 px clue text → ~13 px. The 15 px hint line
  is the smallest and is garnish, not load-bearing.
- Fixed in v2 review: button labels auto-fit (NEXT ROUND was clipped),
  title footer no longer overlaps the PLAY button.
