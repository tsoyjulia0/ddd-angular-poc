// Structural metrics. Definitions are documented in README.md and in the paper.
import { mkdirSync, writeFileSync } from 'node:fs';
import { DOMAINS as BUSINESS } from './ownership.mjs';
import { buildGraph } from './graph.mjs';

export function measure(graph, DOMAINS = BUSINESS) {
  const byFile = new Map(graph.nodes.map((n) => [n.file, n]));
  const owner = (f) => byFile.get(f).owner;
  const business = (f) => DOMAINS.includes(owner(f));
  const cross = graph.edges.filter((e) => business(e.from) && business(e.to) && owner(e.from) !== owner(e.to));
  const contract = graph.edges.filter((e) => business(e.from) && owner(e.to) === 'contracts');

  const next = new Map(graph.nodes.map((n) => [n.file, []]));
  for (const e of graph.edges) next.get(e.from).push(e.to);
  const reach = (starts) => {
    const seen = new Set(starts);
    const stack = [...starts];
    while (stack.length) for (const t of next.get(stack.pop())) if (!seen.has(t)) { seen.add(t); stack.push(t); }
    return seen;
  };

  // Propagation cost (MacCormack et al., 2006): density of the visibility matrix.
  const n = graph.nodes.length;
  const visible = graph.nodes.reduce((sum, node) => sum + reach([node.file]).size, 0);

  const pairs = new Set(cross.map((e) => `${owner(e.from)}>${owner(e.to)}`));
  const domainReach = (d) => {
    const seen = new Set(); const stack = [d];
    while (stack.length) { const c = stack.pop(); for (const p of pairs) { const [a, b] = p.split('>'); if (a === c && !seen.has(b)) { seen.add(b); stack.push(b); } } }
    return seen;
  };

  const usedBy = (file) => new Set(graph.edges.filter((e) => e.to === file && business(e.from)).map((e) => owner(e.from)));
  const sharedServices = graph.nodes.filter((s) => s.injectable && usedBy(s.file).size >= 2).map((s) => s.file);

  const loc = (files) => files.reduce((sum, f) => sum + byFile.get(f).loc, 0);
  const extraction = Object.fromEntries(DOMAINS.map((d) => {
    const own = graph.nodes.filter((x) => x.owner === d).map((x) => x.file);
    const foreign = [...reach(own)].filter((f) => business(f) && owner(f) !== d);
    return [d, { ownFiles: own.length, ownLoc: loc(own), foreignFiles: foreign.length, foreignLoc: loc(foreign), foreignDomains: new Set(foreign.map(owner)).size }];
  }));

  return {
    files: n,
    loc: loc(graph.nodes.map((x) => x.file)),
    filesByOwner: Object.fromEntries([...DOMAINS, 'contracts', 'shared', 'shell'].map((o) => [o, graph.nodes.filter((x) => x.owner === o).length])),
    edges: graph.edges.length,
    crossDomainDependencies: cross.length,
    crossDomainPerBusinessFile: cross.length / graph.nodes.filter((x) => DOMAINS.includes(x.owner)).length,
    crossDomainByTarget: { services: cross.filter((e) => byFile.get(e.to).injectable).length, models: cross.filter((e) => /\/models?\//.test(e.to)).length },
    crossDomainPairs: [...pairs].sort(),
    domainsInCycles: DOMAINS.filter((d) => domainReach(d).has(d)).length,
    contractDependencies: contract.length,
    contractBySource: Object.fromEntries(DOMAINS.map((d) => [d, contract.filter((e) => owner(e.from) === d).length])),
    contractPairs: [...new Set(contract.map((e) => `${owner(e.from)}>${e.to}`))].sort(),
    sharedServices,
    propagationCost: visible / (n * n),
    extraction,
    isolatedDomains: DOMAINS.filter((d) => extraction[d].foreignFiles === 0).length,
    crossEdges: cross.map((e) => `${e.from} -> ${e.to}`),
  };
}

if (process.argv[1] === import.meta.filename) {
  const result = { layered: measure(buildGraph('layered')), ddd: measure(buildGraph('ddd')) };
  mkdirSync('results', { recursive: true });
  writeFileSync('results/structure.json', JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
}
