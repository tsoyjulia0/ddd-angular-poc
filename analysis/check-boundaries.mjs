// Fails when a bounded context imports another context, or when the shared
// kernel or the contracts depend on a context. Meant for continuous integration.
import { DOMAINS } from './ownership.mjs';
import { buildGraph } from './graph.mjs';

const LAYERS = { domain: ['domain'], infrastructure: ['domain', 'infrastructure'], application: ['domain', 'infrastructure', 'application'], presentation: ['domain', 'application', 'presentation'] };
const { nodes, edges } = buildGraph('ddd');
const owner = new Map(nodes.map((n) => [n.file, n.owner]));
const layer = (f) => f.match(/^domains\/\w+\/(\w+)\//)?.[1];
const errors = [];
for (const { from, to } of edges) {
  const [a, b] = [owner.get(from), owner.get(to)];
  if (DOMAINS.includes(b) && a !== b && !(a === 'shell' && to.endsWith('public-api.ts'))) errors.push(`context boundary: ${from} -> ${to}`);
  if (DOMAINS.includes(a) && b === 'shell') errors.push(`depends on shell: ${from} -> ${to}`);
  if (a === b && layer(from) && layer(to) && !LAYERS[layer(from)].includes(layer(to))) errors.push(`layer order: ${from} -> ${to}`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Boundaries hold: ${nodes.length} files, ${edges.length} dependencies checked.`);
