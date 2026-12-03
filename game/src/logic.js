// The Acrostic rules as a pure state machine: no DOM, no canvas, no random
// numbers, so a scripted sequence of calls always reaches the same state.
// One round: five clues. The player types a word that fits a clue; its first
// letter must match the hidden word's letter at that clue's place.
//   green  = first letter right (letter locks, +100; exact clue answer +50)
//   amber  = a real word, but the wrong first letter
//   red    = not in the word list, or too short to be a word
// Lock all five letters to reveal the hidden word and finish the round.

import tuning from './tuning.json' with { type: 'json' };
import { isWord } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND = 'round';
export const SCREEN_FINAL = 'final';

const LETTER_POINTS = tuning.scoring.letter;
const EXACT_BONUS = tuning.scoring.exactBonus;
const ROUND_BONUS = tuning.scoring.roundBonus;
export const PAR_SECONDS = tuning.scoring.parSeconds;
const PAR_BONUS = tuning.scoring.parBonus;
const HINT_COST = tuning.scoring.hintCost;
const HINTS_PER_ROUND = tuning.scoring.hintsPerRound;

/** Seconds as m:ss for the timer readouts. */
export function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Fresh game: title screen, round 1 ready but not started. */
export function createGame() {
  return {
    screen: SCREEN_TITLE,
    roundIndex: 0,
    clueIndex: 0,
    typed: '',
    // One slot per clue: { word, status } — status 'open' | 'locked' | 'exact'.
    slots: [],
    locked: [false, false, false, false, false],
    // Hints spent this round: the revealed first letter per clue ('' = none).
    hints: ['', '', '', '', ''],
    hintsLeft: HINTS_PER_ROUND,
    roundElapsed: 0,
    elapsed: 0,
    lastRoundTime: 0,
    lastRoundUnderPar: false,
    feedback: { kind: 'info', text: 'Type a word, press ENTER. Its first letter is the clue.' },
    score: 0,
    roundScores: [],
    attempts: 0,
    roundAttempts: 0,
    muted: false,
  };
}

export function currentRound(game) {
  return tuning.rounds[game.roundIndex];
}

function resetRound(game) {
  game.clueIndex = 0;
  game.typed = '';
  game.slots = currentRound(game).clues.map(() => ({ word: '', status: 'open' }));
  game.locked = [false, false, false, false, false];
  game.hints = ['', '', '', '', ''];
  game.hintsLeft = HINTS_PER_ROUND;
  game.roundElapsed = 0;
  game.roundAttempts = 0;
  game.feedback = { kind: 'info', text: `Case ${game.roundIndex + 1} — ${currentRound(game).theme}. Five clues, one hidden word. Beat par ${fmtTime(PAR_SECONDS)} for +${PAR_BONUS}.` };
}

/** Title -> round 1. */
export function startGame(game) {
  game.roundIndex = 0;
  game.score = 0;
  game.roundScores = [];
  game.attempts = 0;
  resetRound(game);
  game.screen = SCREEN_PLAY;
}

/** Restart the whole game from any screen. */
export function restart(game) {
  const muted = game.muted;
  const fresh = createGame();
  fresh.muted = muted;
  Object.assign(game, fresh);
  startGame(game);
}

export function selectClue(game, index) {
  if (game.screen !== SCREEN_PLAY) return;
  if (index < 0 || index >= 5) return;
  game.clueIndex = index;
  game.typed = '';
}

export function typeLetter(game, ch) {
  if (game.screen !== SCREEN_PLAY) return;
  if (!/^[a-z]$/i.test(ch)) return;
  if (game.typed.length >= 12) return;
  game.typed += ch.toUpperCase();
}

export function eraseLetter(game) {
  if (game.screen !== SCREEN_PLAY) return;
  game.typed = game.typed.slice(0, -1);
}

/**
 * Spend a hint on the active clue: reveal its answer's first letter for
 * HINT_COST points (score never goes below 0). Three hints per round.
 * Returns { kind } — 'hint' when one was spent, 'none' when it was not.
 */
export function spendHint(game) {
  if (game.screen !== SCREEN_PLAY) return { kind: 'none' };
  if (game.locked[game.clueIndex]) {
    game.feedback = { kind: 'info', text: 'That clue is already solved — pick another one.' };
    return { kind: 'none' };
  }
  if (game.hints[game.clueIndex] !== '') {
    game.feedback = { kind: 'info', text: `You already know this one starts with ${game.hints[game.clueIndex]}.` };
    return { kind: 'none' };
  }
  if (game.hintsLeft <= 0) {
    game.feedback = { kind: 'warn', text: 'No hints left this round.' };
    return { kind: 'none' };
  }
  const letter = currentRound(game).clues[game.clueIndex].answer[0];
  game.hints[game.clueIndex] = letter;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - HINT_COST);
  game.feedback = { kind: 'good', text: `Hint: this word starts with ${letter}. (−${HINT_COST})` };
  return { kind: 'hint' };
}

/**
 * Judge the typed word for the active clue. Returns { kind, points } and
 * updates the game; kind is 'locked' | 'exact' | 'amber' | 'invalid'.
 */
export function submitGuess(game) {
  if (game.screen !== SCREEN_PLAY) return { kind: 'none', points: 0 };
  const word = game.typed.trim().toUpperCase();
  if (word.length < 2) {
    game.feedback = { kind: 'bad', text: 'Too short — type a real word (2+ letters).' };
    game.typed = '';
    return { kind: 'invalid', points: 0 };
  }
  if (!isWord(word)) {
    game.feedback = { kind: 'bad', text: `"${word}" is not in the word list — try a common word.` };
    game.typed = '';
    return { kind: 'invalid', points: 0 };
  }
  game.attempts += 1;
  game.roundAttempts += 1;
  const round = currentRound(game);
  const hiddenLetter = round.hidden[game.clueIndex];
  const answer = round.clues[game.clueIndex].answer;
  if (word[0] !== hiddenLetter) {
    game.feedback = { kind: 'warn', text: `"${word}" is a good word — but the wrong first letter for this clue.` };
    game.typed = '';
    return { kind: 'amber', points: 0 };
  }
  const exact = word === answer;
  const points = LETTER_POINTS + (exact ? EXACT_BONUS : 0);
  game.score += points;
  game.locked[game.clueIndex] = true;
  game.slots[game.clueIndex] = { word, status: exact ? 'exact' : 'locked' };
  game.typed = '';
  if (exact) {
    game.feedback = { kind: 'good', text: `Exact! ${word} — the clue's own word. +${points}` };
  } else {
    game.feedback = { kind: 'good', text: `${word} locks the letter ${hiddenLetter}. +${points}` };
  }
  if (game.locked.every(Boolean)) {
    const underPar = game.roundElapsed <= PAR_SECONDS;
    const timeBonus = underPar ? PAR_BONUS : 0;
    game.score += ROUND_BONUS + timeBonus;
    game.lastRoundTime = game.roundElapsed;
    game.lastRoundUnderPar = underPar;
    game.roundScores.push(game.score - game.roundScores.reduce((a, b) => a + b, 0));
    game.screen = SCREEN_ROUND;
    game.feedback = { kind: 'good', text: `Hidden word revealed: ${round.hidden}! Round bonus +${ROUND_BONUS}${underPar ? `, under par +${PAR_BONUS}` : ''}.` };
    return { kind: exact ? 'exact' : 'locked', points: points + ROUND_BONUS + timeBonus, roundDone: true };
  }
  // Move the cursor to the next still-open clue.
  for (let step = 1; step <= 5; step += 1) {
    const next = (game.clueIndex + step) % 5;
    if (!game.locked[next]) {
      game.clueIndex = next;
      break;
    }
  }
  return { kind: exact ? 'exact' : 'locked', points };
}

/** Round-end -> next round, or the final screen after round 3. */
export function advance(game) {
  if (game.screen === SCREEN_ROUND) {
    if (game.roundIndex + 1 >= tuning.rounds.length) {
      game.screen = SCREEN_FINAL;
    } else {
      game.roundIndex += 1;
      resetRound(game);
      game.screen = SCREEN_PLAY;
    }
  } else if (game.screen === SCREEN_FINAL) {
    restart(game);
  }
}

/** Letters of the hidden word the player has locked so far ('?' while hidden). */
export function revealedLetters(game) {
  const hidden = currentRound(game).hidden;
  return hidden.split('').map((ch, i) => (game.locked[i] ? ch : '?'));
}

export function roundCount() {
  return tuning.rounds.length;
}
