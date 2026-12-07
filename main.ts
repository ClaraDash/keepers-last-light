// The Keeper's Last Light — make.fun hand-in program.
//
// Node 22, standard library only, no build step: `node main.ts` copies
// game/ and screenshots/ from beside this file into the output directory and
// writes /output/dossier.json with the vendored make.fun library.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The copy is deterministic on purpose: entries are walked in sorted order,
// every file is written with mode 0644 and every directory with 0755, and
// nothing records a timestamp — so two runs produce byte-identical trees.

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, chmodSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse — more than
// 4 screenshots or one over 256 KiB, more than 993 files in game/ or 48 MiB
// of game files in all, or a path under game/ over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true });
  chmodSync(dst, 0o755);
  const entries = readdirSync(src, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  );
  for (const entry of entries) {
    const from = join(src, entry.name);
    const to = join(dst, entry.name);
    if (entry.isDirectory()) {
      copyTree(from, to);
    } else if (entry.isFile()) {
      writeFileSync(to, readFileSync(from));
      chmodSync(to, 0o644);
    } else {
      throw new Error(`main.ts: ${from} is not a plain file or directory`);
    }
  }
}

function main(): void {
  // Never rm/chmod the output root itself: in the sandbox /output is a
  // root-owned mount point and this program runs as an unprivileged user,
  // so deleting or re-permissioning it fails (EACCES/EPERM) and exits 1.
  // Clear only the entries inside it, then write fresh content.
  mkdirSync(out, { recursive: true });
  for (const entry of readdirSync(out, { withFileTypes: true })) {
    rmSync(join(out, entry.name), { recursive: true, force: true });
  }
  copyTree(join(here, 'game'), join(out, 'game'));
  copyTree(join(here, 'screenshots'), join(out, 'screenshots'));
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
    return;
  }
  chmodSync(join(out, 'dossier.json'), 0o644);
  const gameCount = readdirSync(join(out, 'game'), { recursive: true }).length;
  const shotCount = readdirSync(join(out, 'screenshots')).length;
  console.log(`main.ts: wrote ${out} (game: ${gameCount} entries, screenshots: ${shotCount})`);
}

main();
