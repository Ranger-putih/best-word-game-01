// Display, layout and palette constants for Acrostic (canvas 1280x720).
// One job: numbers and colours, so render.js and input.js agree on geometry.

export const VIEW = { width: 1280, height: 720 };

export const COLORS = {
  bg: '#0F1B2D',
  bgDeep: '#0A1420',
  panel: '#1B2A41',
  panelEdge: '#33507A',
  paper: '#F5EFE0',
  paperEdge: '#D8CDB2',
  ink: '#16202E',
  text: '#EDF2F7',
  muted: '#9FB3C8',
  faint: '#6E8199',
  gold: '#F2B705',
  goldDeep: '#C78F02',
  green: '#2FA866',
  greenSoft: '#7ED3A2',
  amber: '#E8A33D',
  red: '#D9534F',
  clueActive: '#22344F',
  clueLocked: '#173B2A',
};

/** Canvas font string: size in px, weight 400/700, serif for display, sans for UI. */
export function font(size, weight = 400, serif = false) {
  const family = serif ? 'Georgia, "Times New Roman", serif' : 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  return `${weight} ${size}px ${family}`;
}

// Layout of the play screen (shared by render.js and input.js hit-testing).
export const LAYOUT = {
  headerY: 64,
  clueList: { x: 56, y: 100, w: 660, rowH: 80, gap: 8 },
  sidePanel: { x: 756, y: 100, w: 468, h: 432 },
  hiddenBar: { x: 756, y: 158, tile: 78, gap: 12 },
  inputBox: { x: 756, y: 306, w: 468, h: 60 },
  feedback: { x: 756, y: 384, w: 468, h: 92 },
  footerY: 668,
};

// On-screen keyboard for the play screen: three rows, centred, with a HINT
// key (SPACE does the same), DEL and ENTER. One layout function serves both
// the drawing in render.js and the hit-testing in input.js.
export function keyboardKeys() {
  const keyH = 46;
  const gap = 8;
  const rows = [
    { y: 548, keys: 'QWERTYUIOP'.split('').map((label) => ({ label, key: label, w: 56 })) },
    { y: 602, keys: 'ASDFGHJKL'.split('').map((label) => ({ label, key: label, w: 56 })) },
    {
      y: 656,
      keys: [
        { label: 'HINT', key: 'hint', w: 96 },
        ...'ZXCVBNM'.split('').map((label) => ({ label, key: label, w: 56 })),
        { label: 'DEL', key: 'backspace', w: 84 },
        { label: 'ENTER', key: 'enter', w: 120 },
      ],
    },
  ];
  const out = [];
  for (const row of rows) {
    const total = row.keys.reduce((sum, k) => sum + k.w, 0) + gap * (row.keys.length - 1);
    let x = Math.round((VIEW.width - total) / 2);
    for (const k of row.keys) {
      out.push({ ...k, x, y: row.y, h: keyH });
      x += k.w + gap;
    }
  }
  return out;
}

// Clickable buttons (title / round-end / final screens).
export const BUTTONS = {
  start: { x: 490, y: 566, w: 300, h: 64, label: '▶  PLAY — press SPACE' },
  next: { x: 490, y: 560, w: 300, h: 64, label: 'NEXT ROUND — press ENTER' },
  again: { x: 490, y: 560, w: 300, h: 64, label: 'PLAY AGAIN — press R' },
};
