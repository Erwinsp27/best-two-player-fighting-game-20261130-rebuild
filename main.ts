// Lantern Clash hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ from this repository to the output directory
// and writes dossier.json with buildDossier from vendor/makefun-game.ts.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outDir, { recursive: true });

const gameSrc = join(repoRoot, 'game');
const shotsSrc = join(repoRoot, 'screenshots');
if (!existsSync(gameSrc)) throw new Error('game/ directory not found in repository');
if (!existsSync(shotsSrc)) throw new Error('screenshots/ directory not found in repository');

cpSync(gameSrc, join(outDir, 'game'), { recursive: true, dereference: false });
cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true, dereference: false });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('Wrote ' + join(outDir, 'dossier.json') + ' (' + dossier.length + ' bytes)');
