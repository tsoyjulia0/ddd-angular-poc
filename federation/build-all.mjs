// Builds both monoliths and the three federated variants (17 builds).
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

for (const project of Object.keys(JSON.parse(readFileSync('angular.json', 'utf8')).projects)) {
  const { status, stdout, stderr } = spawnSync('ng', ['build', project], { encoding: 'utf8' });
  if (status !== 0) { console.error(stdout, stderr); process.exit(status ?? 1); }
  console.log(`built ${project}`);
}
