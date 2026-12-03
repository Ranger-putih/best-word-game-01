// Acrostic boot: open the canvas, wire input, and run.
// With ?shot=start|play|round|end the game stages that scene once and stops,
// then sets window.__shotReady so a headless browser knows the frame is done.

import { VIEW } from './config.js';
import { createGame } from './logic.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

if (shot) {
  const { game } = stageShot(shot);
  render(ctx, game);
  window.__shotReady = true;
} else {
  const game = createGame();
  attachInput(canvas, () => game);
  // Debug handle for local playtests (read-only state inspection).
  window.__acrostic = game;
  let last = performance.now();
  const loop = (now) => {
    // Elapsed time only runs while a round is being played (never on the
    // title, round-end or final screens); capped per frame so a tab switch
    // cannot jump the clock.
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (game.screen === 'play') {
      game.roundElapsed += dt;
      game.elapsed += dt;
    }
    render(ctx, game);
    window.requestAnimationFrame(loop);
  };
  window.requestAnimationFrame(loop);
}
