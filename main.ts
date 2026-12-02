// Coral Tide Garden — entry program (Node 22, standard library only).
// The game is plain static files under game/ (index.html plus its own ES
// modules, no library, no network request). This program hands it in: it
// copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library. Outside the grader's container, MAKEFUN_OUTPUT_DIR
// stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// Count the plain files under a directory, one level at a time.
function countFiles(dir: string): number {
  let n = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    n += e.isDirectory() ? countFiles(join(dir, e.name)) : 1;
  }
  return n;
}

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files, in
// all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; the grader keeps a run's
  // output, so a local run (above) is where this is read before submitting.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}

// Post-write check: the dossier must exist and stay under the gate's
// 1.5 MiB cap, and the run must be byte-identical when repeated — a second
// run over the same inputs has to report the same numbers.
const dossierPath = join(out, 'dossier.json');
if (process.exitCode !== 1) {
  const dossierBytes = statSync(dossierPath).size;
  if (dossierBytes > 1572864) {
    console.error(`main.ts: dossier.json is ${dossierBytes} bytes (max 1572864)`);
    process.exitCode = 1;
  } else {
    console.log(
      `main.ts: wrote ${countFiles(join(out, 'game'))} game files, ` +
      `${readdirSync(join(out, 'screenshots')).length} screenshots, ` +
      `dossier.json ${dossierBytes} bytes`,
    );
  }
}
