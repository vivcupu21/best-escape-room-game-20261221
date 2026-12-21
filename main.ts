// The Clockmaker's Last Hour — hand-in program.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit library, byte for byte as the gate rebuilds it.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

for (const part of ['game', 'screenshots']) {
  if (!existsSync(join(here, part))) throw new Error(`missing ${part}/ beside main.ts`);
}
mkdirSync(out, { recursive: true });
// Clear stale copies so a re-run can never hand in yesterday's game.
rmSync(join(out, 'game'), { recursive: true, force: true });
rmSync(join(out, 'screenshots'), { recursive: true, force: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
if (dossier.length > 1.5 * 1024 * 1024) {
  throw new Error(`dossier.json is ${dossier.length} bytes, over the 1.5 MiB gate cap`);
}
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`hand-in ready in ${out}: game/ + screenshots/ copied, dossier.json ${dossier.length} bytes`);
