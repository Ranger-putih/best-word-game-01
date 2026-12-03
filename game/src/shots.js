// The screenshot scenes behind ?shot=start|play|round|end. Each one plays the
// real rules forward from a fresh game with a fixed script of guesses, so the
// frame is what a short game really looks like and the same scene always
// gives the same frame. No randomness anywhere: rounds are fixed in
// tuning.json and every guess here is spelled out.

import { SCREEN_FINAL, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE, advance, createGame, currentRound, startGame, submitGuess, typeLetter } from './logic.js';

/** Type `word` into the active clue and submit it. */
function guess(game, word) {
  for (const ch of word) typeLetter(game, ch);
  return submitGuess(game);
}

/** Solve the whole current round with its exact clue answers. */
function solveRound(game) {
  const round = currentRound(game);
  for (let i = 0; i < 5; i += 1) {
    // The cursor auto-advances to the next open clue after each lock.
    guess(game, round.clues[game.clueIndex].answer);
  }
}

/**
 * Set the game to the named scene and return the screen to draw.
 * Unknown names are the title screen.
 */
export function stageShot(name) {
  const game = createGame();
  if (name === 'play') {
    startGame(game);
    // Three letters locked green, then one good word with the wrong first
    // letter (amber), then a half-typed word on the fourth clue: the frame
    // shows every kind of feedback at once. The clock reads 1:27, mid-par.
    game.roundElapsed = 87;
    guess(game, 'LAMP');
    guess(game, 'ICE');
    guess(game, 'GLOW');
    guess(game, 'SNOW');
    for (const ch of 'HOR') typeLetter(game, ch);
    return { game, screen: SCREEN_PLAY };
  }
  if (name === 'round') {
    startGame(game);
    game.roundElapsed = 72;
    solveRound(game);
    return { game, screen: SCREEN_ROUND };
  }
  if (name === 'end') {
    startGame(game);
    game.roundElapsed = 72;
    solveRound(game);
    advance(game);
    game.roundElapsed = 95;
    solveRound(game);
    advance(game);
    game.roundElapsed = 68;
    solveRound(game);
    advance(game);
    return { game, screen: SCREEN_FINAL };
  }
  return { game, screen: SCREEN_TITLE };
}
