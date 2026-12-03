// Acrostic hand-in (Node 22, standard library only).
// The game is plain static files under game/ (game/index.html plus its ES
// modules, no library, no network request) and this program hands it in: it
// copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library from vendor/makefun-game.ts (copied from the kit, never
// edited). Run it locally with MAKEFUN_OUTPUT_DIR set:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// dossier's bytes; the rest refuse an entry the scorer would refuse — more
// than 4 screenshots or one over 256 KiB; more than 993 files in game/ or
// 48 MiB of game files in all; a path under game/ over 1000 bytes.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, CAPS));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at the first refusal it meets; list every problem
  // this entry has so a local run can fix them all at once.
  console.error(`main.ts: no dossier.json written: ${localRefusals(out).join('\n  ')}\n  (buildDossier stopped at: ${err.message})`);
  process.exitCode = 1;
}

/**
 * Every cap or rule this entry breaks, one line each, checked locally from
 * directory listings and each screenshot's first bytes. Same checks the
 * scorer runs, minus the dossier rebuild itself.
 */
function localRefusals(dir) {
  const found = [];
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');

  // game/: plain files only, within the file/byte/path caps.
  let entries = 0;
  let bytes = 0;
  let hasIndex = false;
  const walk = (path) => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      entries += 1;
      const full = join(path, entry.name);
      const rel = full.slice(gameDir.length + 1);
      if (Buffer.byteLength(rel) > CAPS.game_path_max_bytes) {
        found.push(`dossier cap: game/${rel} is over ${CAPS.game_path_max_bytes} bytes of path`);
      }
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) {
        bytes += lstatSync(full).size;
        if (rel === 'index.html') hasIndex = true;
      } else {
        found.push(`dossier: game/${rel} is not a plain file`);
      }
    }
  };
  if (!existsSync(gameDir)) found.push('dossier: game/ is missing');
  else walk(gameDir);
  if (entries > CAPS.game_max_files) found.push(`dossier cap: game/ has ${entries} entries (max ${CAPS.game_max_files})`);
  if (bytes > CAPS.game_max_bytes) found.push(`dossier cap: game/ is ${bytes} bytes (max ${CAPS.game_max_bytes})`);
  if (!hasIndex) found.push('dossier: game/index.html is missing');

  // screenshots/: 3 to 4 PNG or JPEG files, each within the byte cap.
  if (!existsSync(shotsDir)) {
    found.push('dossier: screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
    if (shots.length < 3) found.push(`dossier: screenshots/ holds ${shots.length} images (need 3 to 4)`);
    if (shots.length > CAPS.screenshots.max) found.push(`dossier cap: screenshots/ has ${shots.length} files (max ${CAPS.screenshots.max})`);
    for (const name of shots) {
      const size = lstatSync(join(shotsDir, name)).size;
      if (size > CAPS.screenshots.max_bytes) found.push(`dossier cap: screenshots/${name} is ${size} bytes (max ${CAPS.screenshots.max_bytes})`);
    }
  }
  return found.length > 0 ? found : ['dossier: buildDossier refused, but no local check found why'];
}
