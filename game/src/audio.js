// Tiny WebAudio blips for Acrostic: no sound files, everything synthesized.
// Silent when the browser has no AudioContext (headless screenshots) and
// when the player presses M. One job: short feedback tones, nothing more.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function audio() {
  if (muted || typeof window === 'undefined' || !window.AudioContext) return null;
  if (!ctx) {
    try {
      ctx = new window.AudioContext();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime + start);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + dur + 0.02);
  } catch {
    // Sound is garnish: never let it break the game.
  }
}

/** Two rising notes: a letter locked. */
export function blipLock() {
  tone(523.25, 0, 0.12);
  tone(783.99, 0.09, 0.16);
}

/** One low note: wrong first letter. */
export function blipAmber() {
  tone(220, 0, 0.18, 'triangle', 0.1);
}

/** Dull thud: not a word. */
export function blipBad() {
  tone(140, 0, 0.2, 'sawtooth', 0.07);
}

/** Little arpeggio: a hidden word revealed. */
export function blipWin() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.09, 0.2));
}
