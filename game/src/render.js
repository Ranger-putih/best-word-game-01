// Every pixel of Acrostic, drawn on one canvas. Four screens — title (the
// how-to), play, round-end, final — all from the same state logic.js owns.
// Colours and geometry come from config.js, so the palette stays consistent.

import { BUTTONS, COLORS, LAYOUT, VIEW, font, keyboardKeys } from './config.js';
import { PAR_SECONDS, SCREEN_FINAL, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE, currentRound, fmtTime, revealedLetters, roundCount } from './logic.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, f, color, align = 'left') {
  ctx.font = f;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function wrap(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(next).width <= maxWidth) {
      line = next;
    } else {
      if (line !== '') lines.push(line);
      line = word;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** Faint oversized letters behind everything: texture, never content. */
function backdrop(ctx) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.font = font(300, 700, true);
  ctx.fillStyle = 'rgba(237, 242, 247, 0.035)';
  ctx.textAlign = 'left';
  ctx.fillText('A', 980, 260);
  ctx.fillText('C', -40, 700);
  ctx.fillText('R', 1080, 700);
  ctx.fillText('O', 60, 240);
}

function header(ctx, game) {
  text(ctx, 'ACROSTIC', 56, LAYOUT.headerY, font(30, 700, true), COLORS.gold);
  const round = currentRound(game);
  text(ctx, `CASE ${game.roundIndex + 1}/${roundCount()}  ·  ${round.theme.toUpperCase()}`, 640, LAYOUT.headerY, font(22, 400), COLORS.muted, 'center');
  text(ctx, `SCORE  ${game.score}`, 1224, LAYOUT.headerY, font(26, 700), COLORS.text, 'right');
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(56, 84, 1168, 2);
}

function clueRows(ctx, game) {
  const round = currentRound(game);
  const list = LAYOUT.clueList;
  round.clues.forEach((clue, i) => {
    const y = list.y + i * (list.rowH + list.gap);
    const slot = game.slots[i];
    const active = game.screen === SCREEN_PLAY && game.clueIndex === i;
    ctx.beginPath();
    roundRect(ctx, list.x, y, list.w, list.rowH, 12);
    if (slot.status !== 'open') {
      ctx.fillStyle = COLORS.clueLocked;
    } else if (active) {
      ctx.fillStyle = COLORS.clueActive;
    } else {
      ctx.fillStyle = COLORS.panel;
    }
    ctx.fill();
    ctx.lineWidth = active ? 3 : 1;
    ctx.strokeStyle = active ? COLORS.gold : COLORS.panelEdge;
    ctx.stroke();
    // Number disc.
    ctx.beginPath();
    ctx.arc(list.x + 44, y + list.rowH / 2, 24, 0, Math.PI * 2);
    ctx.fillStyle = slot.status !== 'open' ? COLORS.green : active ? COLORS.gold : COLORS.panelEdge;
    ctx.fill();
    text(ctx, String(i + 1), list.x + 44, y + list.rowH / 2 + 8, font(22, 700), slot.status !== 'open' || active ? COLORS.ink : COLORS.text, 'center');
    // Clue text.
    text(ctx, clue.text, list.x + 84, y + 32, font(22, 400), COLORS.text);
    // Locked word (or the answer's length as a hint while open).
    if (slot.status !== 'open') {
      const label = slot.status === 'exact' ? `★ ${slot.word}` : slot.word;
      text(ctx, label, list.x + 84, y + 60, font(20, 700), COLORS.greenSoft);
    } else if (game.hints[i] !== '') {
      text(ctx, `Starts with ${game.hints[i]}`, list.x + 84, y + 60, font(20, 700), COLORS.amber);
    } else {
      text(ctx, `${clue.answer.length} letters`, list.x + 84, y + 60, font(18, 400), COLORS.faint);
    }
  });
}

function hiddenWordBar(ctx, game) {
  const bar = LAYOUT.hiddenBar;
  text(ctx, 'HIDDEN WORD', bar.x, bar.y - 14, font(18, 700), COLORS.muted);
  const letters = revealedLetters(game);
  letters.forEach((ch, i) => {
    const x = bar.x + i * (bar.tile + bar.gap);
    ctx.beginPath();
    roundRect(ctx, x, bar.y, bar.tile, bar.tile, 10);
    ctx.fillStyle = game.locked[i] ? COLORS.green : COLORS.paper;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = game.locked[i] ? COLORS.greenSoft : COLORS.paperEdge;
    ctx.stroke();
    text(ctx, ch, x + bar.tile / 2, bar.y + 54, font(44, 700, true), game.locked[i] ? COLORS.paper : COLORS.faint, 'center');
  });
}

function inputBox(ctx, game) {
  const box = LAYOUT.inputBox;
  text(ctx, 'YOUR WORD  —  clue ' + (game.clueIndex + 1), box.x, box.y - 12, font(18, 700), COLORS.muted);
  ctx.beginPath();
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fillStyle = COLORS.bgDeep;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  const shown = game.typed === '' ? 'type here…' : game.typed;
  text(ctx, shown, box.x + 18, box.y + 40, font(30, 700), game.typed === '' ? COLORS.faint : COLORS.text);
  text(ctx, 'ENTER to submit', box.x + box.w - 16, box.y + 40, font(16, 400), COLORS.faint, 'right');
}

function feedbackBanner(ctx, game) {
  const fb = LAYOUT.feedback;
  const color = game.feedback.kind === 'good' ? COLORS.green : game.feedback.kind === 'warn' ? COLORS.amber : game.feedback.kind === 'bad' ? COLORS.red : COLORS.muted;
  ctx.beginPath();
  roundRect(ctx, fb.x, fb.y, fb.w, fb.h, 10);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.stroke();
  ctx.font = font(19, 400);
  const lines = wrap(ctx, game.feedback.text, fb.w - 32);
  lines.slice(0, 3).forEach((line, i) => {
    text(ctx, line, fb.x + 16, fb.y + 30 + i * 26, font(19, 400), i === 0 ? color : COLORS.text);
  });
}

function sidePanel(ctx, game) {
  const panel = LAYOUT.sidePanel;
  ctx.beginPath();
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 14);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.stroke();
  hiddenWordBar(ctx, game);
  text(ctx, `⏱ ${fmtTime(game.roundElapsed)}  ·  PAR ${fmtTime(PAR_SECONDS)}  ·  HINTS ${game.hintsLeft}`, panel.x, 272, font(19, 700), COLORS.text);
  inputBox(ctx, game);
  feedbackBanner(ctx, game);
  text(ctx, 'Green locks the letter · amber = good word, wrong first letter', panel.x, panel.y + panel.h - 16, font(15, 400), COLORS.faint);
}

function footer(ctx, str) {
  text(ctx, str, 640, LAYOUT.footerY, font(18, 400), COLORS.muted, 'center');
}

function button(ctx, box) {
  ctx.beginPath();
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
  // Shrink the label until it fits inside the button with room to spare.
  let size = 22;
  ctx.font = font(size, 700);
  while (ctx.measureText(box.label).width > box.w - 32 && size > 14) {
    size -= 1;
    ctx.font = font(size, 700);
  }
  text(ctx, box.label, box.x + box.w / 2, box.y + box.h / 2 + size / 2 - 2, font(size, 700), COLORS.ink, 'center');
}

function drawTitle(ctx, game) {
  text(ctx, 'ACROSTIC', 640, 128, font(92, 700, true), COLORS.gold, 'center');
  text(ctx, 'A codebreaker’s word game — five clues, five first letters, one hidden word', 640, 172, font(26, 400), COLORS.text, 'center');
  // How-to panel.
  ctx.beginPath();
  roundRect(ctx, 240, 210, 800, 300, 14);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.stroke();
  const steps = [
    ['1', 'Read the clue.', '“Frozen water” — the answer is ICE.'],
    ['2', 'Type a word that fits it.', 'Any common English word counts.'],
    ['3', 'Its FIRST letter must match the hidden word.', 'Green locks the letter · amber = good word, wrong first letter.'],
  ];
  steps.forEach(([n, head, sub], i) => {
    const y = 248 + i * 82;
    ctx.beginPath();
    ctx.arc(292, y + 8, 22, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.gold;
    ctx.fill();
    text(ctx, n, 292, y + 16, font(22, 700), COLORS.ink, 'center');
    text(ctx, head, 330, y + 16, font(23, 700), COLORS.text);
    text(ctx, sub, 330, y + 46, font(19, 400), COLORS.muted);
  });
  // Worked example strip.
  ctx.beginPath();
  roundRect(ctx, 240, 470, 800, 40, 10);
  ctx.fillStyle = COLORS.clueLocked;
  ctx.fill();
  text(ctx, 'Example:  clue “Frozen water”  →  ICE  →  letter I locks into _ _ I _ _', 640, 496, font(20, 700), COLORS.greenSoft, 'center');
  button(ctx, BUTTONS.start);
  footer(ctx, '3 rounds · 5 clues each · beat the 2:00 par for +50 · SPACE hint (−25) · M sound on/off');
}

function drawKeyboard(ctx) {
  for (const k of keyboardKeys()) {
    ctx.beginPath();
    roundRect(ctx, k.x, k.y, k.w, k.h, 9);
    if (k.key === 'enter') {
      ctx.fillStyle = COLORS.gold;
    } else if (k.key === 'hint') {
      ctx.fillStyle = COLORS.clueActive;
    } else {
      ctx.fillStyle = COLORS.panel;
    }
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = k.key === 'hint' ? COLORS.gold : COLORS.panelEdge;
    ctx.stroke();
    const size = k.w <= 56 ? 20 : 17;
    const color = k.key === 'enter' ? COLORS.ink : k.key === 'hint' ? COLORS.amber : COLORS.text;
    text(ctx, k.label, k.x + k.w / 2, k.y + k.h / 2 + size / 2 - 1, font(size, 700), color, 'center');
  }
}

function drawPlay(ctx, game) {
  header(ctx, game);
  clueRows(ctx, game);
  sidePanel(ctx, game);
  drawKeyboard(ctx);
}

function drawRound(ctx, game) {
  const round = currentRound(game);
  text(ctx, `${round.hidden} — REVEALED!`, 640, 150, font(64, 700, true), COLORS.gold, 'center');
  text(ctx, `Round ${game.roundIndex + 1} · ${round.theme}`, 640, 196, font(26, 400), COLORS.muted, 'center');
  const letters = round.hidden.split('');
  const tile = 84;
  const total = letters.length * tile + (letters.length - 1) * 14;
  letters.forEach((ch, i) => {
    const x = 640 - total / 2 + i * (tile + 14);
    ctx.beginPath();
    roundRect(ctx, x, 240, tile, tile, 12);
    ctx.fillStyle = COLORS.green;
    ctx.fill();
    text(ctx, ch, x + tile / 2, 240 + 58, font(48, 700, true), COLORS.paper, 'center');
  });
  const roundScore = game.roundScores[game.roundScores.length - 1] ?? 0;
  text(ctx, `Round score  ${roundScore}   ·   Total  ${game.score}`, 640, 400, font(30, 700), COLORS.text, 'center');
  text(ctx, `Finished in ${fmtTime(game.lastRoundTime)}${game.lastRoundUnderPar ? ' · under the 2:00 par (+50)' : ' · over par — no time bonus'}`, 640, 444, font(21, 400), game.lastRoundUnderPar ? COLORS.greenSoft : COLORS.muted, 'center');
  text(ctx, 'Five letters · five clues · every guess answered on the spot', 640, 478, font(21, 400), COLORS.muted, 'center');
  button(ctx, game.roundIndex + 1 >= roundCount() ? { ...BUTTONS.next, label: 'SEE YOUR TOTAL — press ENTER' } : BUTTONS.next);
  footer(ctx, 'ENTER next round  ·  R play again from the start');
}

function drawFinal(ctx, game) {
  text(ctx, 'You spelled them all!', 640, 130, font(60, 700, true), COLORS.gold, 'center');
  text(ctx, 'Three hidden words, fifteen clues, every letter earned.', 640, 176, font(24, 400), COLORS.muted, 'center');
  const words = ['LIGHT', 'OCEAN', 'MUSIC'];
  words.forEach((word, i) => {
    const y = 236 + i * 84;
    ctx.beginPath();
    roundRect(ctx, 380, y, 520, 64, 12);
    ctx.fillStyle = COLORS.panel;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = COLORS.panelEdge;
    ctx.stroke();
    text(ctx, word, 420, y + 42, font(30, 700, true), COLORS.greenSoft);
    text(ctx, `${game.roundScores[i] ?? 0} pts`, 860, y + 42, font(26, 700), COLORS.text, 'right');
  });
  text(ctx, `TOTAL SCORE  ${game.score}`, 640, 540, font(34, 700), COLORS.text, 'center');
  button(ctx, BUTTONS.again);
  footer(ctx, 'Thanks for playing — R to play again');
}

/** Draw the whole game for the current state. */
export function render(ctx, game) {
  backdrop(ctx);
  if (game.screen === SCREEN_TITLE) drawTitle(ctx, game);
  else if (game.screen === SCREEN_PLAY) drawPlay(ctx, game);
  else if (game.screen === SCREEN_ROUND) drawRound(ctx, game);
  else if (game.screen === SCREEN_FINAL) drawFinal(ctx, game);
}
