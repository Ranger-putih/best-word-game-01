// Keyboard and mouse for Acrostic: one job, translating presses and clicks
// into the logic.js calls. Geometry comes from config.js, shared with render.

import { BUTTONS, LAYOUT, keyboardKeys } from './config.js';
import { SCREEN_FINAL, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE, advance, eraseLetter, restart, selectClue, spendHint, startGame, submitGuess, typeLetter } from './logic.js';
import { blipAmber, blipBad, blipLock, blipWin, setMuted } from './audio.js';

function inBox(x, y, box) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

function soundFor(result, game) {
  if (result.kind === 'exact' || result.kind === 'locked') {
    if (result.roundDone) blipWin();
    else blipLock();
  } else if (result.kind === 'amber') blipAmber();
  else if (result.kind === 'invalid') blipBad();
}

/** Attach listeners to the page; `getGame` returns the live state. */
export function attachInput(canvas, getGame) {
  window.addEventListener('keydown', (event) => {
    const game = getGame();
    // During play every letter types — M and R are letters here (LAMP, TORCH),
    // so the M mute and R restart shortcuts live only on the other screens.
    if (game.screen === SCREEN_PLAY) {
      if (event.key === 'Enter') {
        event.preventDefault();
        soundFor(submitGuess(game), game);
      } else if (event.key === ' ') {
        // SPACE is the hint key mid-game (it never types a letter).
        event.preventDefault();
        if (spendHint(game).kind === 'hint') blipLock();
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        eraseLetter(game);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        selectClue(game, (game.clueIndex + 4) % 5);
      } else if (event.key === 'ArrowDown' || event.key === 'Tab') {
        event.preventDefault();
        selectClue(game, (game.clueIndex + 1) % 5);
      } else if (/^[1-5]$/.test(event.key)) {
        selectClue(game, Number(event.key) - 1);
      } else if (/^[a-zA-Z]$/.test(event.key)) {
        typeLetter(game, event.key);
      }
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      game.muted = !game.muted;
      setMuted(game.muted);
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      restart(game);
      return;
    }
    if (game.screen === SCREEN_TITLE) {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        startGame(game);
      }
      return;
    }
    if (game.screen === SCREEN_ROUND || game.screen === SCREEN_FINAL) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        advance(game);
      }
    }
  });

  canvas.addEventListener('click', (event) => {
    const game = getGame();
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    if (game.screen === SCREEN_TITLE) {
      if (inBox(x, y, BUTTONS.start)) startGame(game);
      return;
    }
    if (game.screen === SCREEN_ROUND) {
      if (inBox(x, y, BUTTONS.next)) advance(game);
      return;
    }
    if (game.screen === SCREEN_FINAL) {
      if (inBox(x, y, BUTTONS.again)) advance(game);
      return;
    }
    if (game.screen !== SCREEN_PLAY) return;
    const list = LAYOUT.clueList;
    if (x >= list.x && x <= list.x + list.w) {
      const row = Math.floor((y - list.y) / (list.rowH + list.gap));
      if (row >= 0 && row < 5 && y >= list.y + row * (list.rowH + list.gap) && y <= list.y + row * (list.rowH + list.gap) + list.rowH) {
        selectClue(game, row);
        return;
      }
    }
    // On-screen keyboard: letters type, ENTER submits, DEL erases, HINT spends one.
    for (const k of keyboardKeys()) {
      if (inBox(x, y, k)) {
        if (k.key === 'enter') soundFor(submitGuess(game), game);
        else if (k.key === 'backspace') eraseLetter(game);
        else if (k.key === 'hint') {
          if (spendHint(game).kind === 'hint') blipLock();
        } else typeLetter(game, k.key);
        return;
      }
    }
  });
}
