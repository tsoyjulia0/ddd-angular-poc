// Change-impact experiment. Each public member of the business code (service
// methods and fields, model properties, exported functions) is renamed at its
// declaration only, the application is type-checked with the Angular compiler
// (templates included), and the files that stop compiling are recorded.
import path from 'node:path';
import { writeFileSync } from 'node:fs';
import ts from 'typescript';
import * as ng from '@angular/compiler-cli';
import { buildGraph, root } from './graph.mjs';
import { DOMAINS, ownerOf, publisherOf } from './ownership.mjs';

function membersOf(sf) {
  const found = [];
  const push = (nameNode, label) => found.push({ label, start: nameNode.getStart(sf), end: nameNode.getEnd() });
  const hidden = (m) => (ts.getCombinedModifierFlags(m) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected)) !== 0;
  for (const st of sf.statements) {
    const exported = ts.canHaveModifiers(st) && ts.getModifiers(st)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    if (!exported) continue;
    if (ts.isInterfaceDeclaration(st)) for (const m of st.members) push(m.name, `${st.name.text}.${m.name.getText(sf)}`);
    if (ts.isClassDeclaration(st) && /@Injectable/.test(st.getText(sf))) for (const m of st.members) if (m.name && !hidden(m)) push(m.name, `${st.name.text}.${m.name.getText(sf)}`);
    if (ts.isFunctionDeclaration(st)) push(st.name, st.name.text);
    if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (d.initializer && ts.isArrowFunction(d.initializer)) push(d.name, d.name.text);
  }
  return found;
}

function run(variant) {
  const app = path.join(root, `apps/${variant}/src/app`);
  const { options, rootNames } = ng.readConfiguration(path.join(root, `apps/${variant}/tsconfig.app.json`));
  const compilerOptions = { ...options, noEmit: true };
  const host = ng.createCompilerHost({ options: compilerOptions });
  const cache = new Map();
  let overlay = null;
  const original = host.getSourceFile.bind(host);
  host.getSourceFile = (file, target, ...rest) => {
    if (overlay?.file === file) return ts.createSourceFile(file, overlay.text, target, true);
    if (file.includes('/node_modules/')) {
      if (!cache.has(file)) cache.set(file, original(file, target, ...rest));
      return cache.get(file);
    }
    return original(file, target, ...rest);
  };
  const brokenFiles = () => {
    const program = ng.createProgram({ rootNames, options: compilerOptions, host });
    const diagnostics = [...program.getTsSemanticDiagnostics(), ...program.getNgStructuralDiagnostics(), ...program.getNgSemanticDiagnostics()];
    const errors = diagnostics.filter((d) => d.category === ts.DiagnosticCategory.Error && d.file);
    return new Set(errors.map((d) => path.relative(app, d.file.fileName.replace(/\.ngtypecheck\.ts$/, '.ts'))));
  };
  const baseline = brokenFiles();
  if (baseline.size) throw new Error(`${variant} does not compile: ${[...baseline]}`);

  const mutants = [];
  for (const node of buildGraph(variant).nodes) {
    if (!DOMAINS.includes(node.owner) && node.owner !== 'contracts') continue;
    const file = path.join(app, node.file);
    const text = ts.sys.readFile(file);
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.ES2022, true);
    for (const m of membersOf(sf)) {
      overlay = { file, text: `${text.slice(0, m.start)}renamed__${m.label.split('.').pop()}${text.slice(m.end)}` };
      const owner = publisherOf(variant, node.file);
      const files = [...brokenFiles()].filter((f) => f !== node.file);
      const foreign = [...new Set(files.map((f) => ownerOf(variant, f)))].filter((o) => DOMAINS.includes(o) && o !== owner).sort();
      mutants.push({ member: m.label, declaredIn: node.file, owner, contract: node.owner === 'contracts', files, foreign });
      process.stdout.write('.');
    }
  }
  overlay = null;
  const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const local = mutants.filter((m) => m.foreign.length === 0).length;
  return {
    members: mutants.length,
    localMembers: local,
    localShare: local / mutants.length,
    meanForeignDomains: mean(mutants.map((m) => m.foreign.length)),
    maxForeignDomains: Math.max(...mutants.map((m) => m.foreign.length)),
    meanFilesToFix: mean(mutants.map((m) => m.files.length)),
    escaping: mutants.filter((m) => m.foreign.length).map((m) => `${m.member} [${m.owner}] -> ${m.foreign.join(', ')}`),
    mutants,
  };
}

const result = { layered: run('layered'), ddd: run('ddd') };
writeFileSync(path.join(root, 'results/change-impact.json'), JSON.stringify(result, null, 2));
console.log();
for (const [name, r] of Object.entries(result)) { const { mutants, ...summary } = r; console.log(name, summary); }
