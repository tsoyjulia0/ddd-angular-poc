// Reads webpack stats of the federated builds and reports how application
// source files are distributed over independently deployed bundles.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { DOMAINS, ownerOf } from './ownership.mjs';
import { root } from './graph.mjs';

const units = ['shell', ...DOMAINS];

function sourcesIn(stats, app) {
  const files = new Map();
  const walk = (modules) => {
    for (const m of modules ?? []) {
      const match = (m.name ?? '').replace(/^.*!/, '').match(new RegExp(`apps/${app}/src/app/(.+\\.ts)$`));
      if (match && !m.modules) files.set(match[1], m.size);
      walk(m.modules);
    }
  };
  for (const chunk of stats.chunks) walk(chunk.modules);
  return files;
}

const result = {};
for (const variant of ['split', 'splitcore', 'ddd']) {
  const app = variant === 'ddd' ? 'ddd' : 'layered';
  const placed = new Map();
  const size = new Map();
  for (const unit of units) {
    const file = path.join(root, `dist/${variant}-mfe${unit === 'shell' ? '' : `/remotes/${unit}`}/stats.json`);
    if (!existsSync(file)) throw new Error(`Missing ${file}; run the federated builds first.`);
    for (const [source, bytes] of sourcesIn(JSON.parse(readFileSync(file, 'utf8')), app)) {
      if (/^remotes\/|index\.ts$|\.remote\.ts$/.test(source)) continue;
      placed.set(source, [...(placed.get(source) ?? []), unit]);
      size.set(source, bytes);
    }
  }
  const files = [...placed.keys()].sort();
  const business = files.filter((f) => DOMAINS.includes(ownerOf(app, f)));
  const mean = (list) => list.reduce((sum, f) => sum + placed.get(f).length, 0) / list.length;
  const foreignIn = Object.fromEntries(DOMAINS.map((d) => [d, business.filter((f) => placed.get(f).includes(d) && ownerOf(app, f) !== d).length]));
  result[variant] = {
    files: files.length,
    meanUnitsPerFile: mean(files),
    meanUnitsPerBusinessFile: mean(business),
    maxUnitsPerBusinessFile: Math.max(...business.map((f) => placed.get(f).length)),
    businessFilesInSeveralUnits: business.filter((f) => placed.get(f).length > 1).length,
    businessFiles: business.length,
    // Shipped only by the remote of the domain that owns the file.
    independentlyReleasable: business.filter((f) => placed.get(f).length === 1 && placed.get(f)[0] === ownerOf(app, f)).length,
    foreignBusinessFilesPerRemote: foreignIn,
    duplicatedBytes: files.reduce((sum, f) => sum + (placed.get(f).length - 1) * size.get(f), 0),
    placement: Object.fromEntries(files.map((f) => [f, placed.get(f)])),
  };
}
writeFileSync(path.join(root, 'results/deployables.json'), JSON.stringify(result, null, 2));
for (const [name, { placement, ...summary }] of Object.entries(result)) console.log(name, summary);
