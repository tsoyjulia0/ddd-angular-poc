// Builds the import graph of the files reachable from main.ts. Imports are
// resolved to the file that declares the symbol, so barrel files do not hide
// or invent dependencies. Tests, the mock API and federation glue are excluded.
import path from 'node:path';
import ts from 'typescript';
import { ownerOf } from './ownership.mjs';

export const root = path.resolve(import.meta.dirname, '..');

/** `external` measures another application: { app, configPath, owner, options }. */
export function buildGraph(variant, external) {
  const app = external?.app ?? path.join(root, `apps/${variant}/src/app`);
  const configPath = external?.configPath ?? path.join(root, `apps/${variant}/tsconfig.app.json`);
  const ownerOfFile = external?.owner ?? ((file) => ownerOf(variant, file));
  const config = ts.parseJsonConfigFileContent(ts.readConfigFile(configPath, ts.sys.readFile).config, ts.sys, path.dirname(configPath));
  const program = ts.createProgram(config.fileNames, { ...config.options, ...external?.options });
  const checker = program.getTypeChecker();
  const inApp = (f) => f.startsWith(app + '/');
  const rel = (f) => path.relative(app, f);

  const nodes = new Map();
  for (const sf of program.getSourceFiles()) {
    if (!inApp(sf.fileName)) continue;
    const text = sf.getFullText();
    nodes.set(rel(sf.fileName), {
      file: rel(sf.fileName),
      owner: ownerOfFile(rel(sf.fileName)),
      loc: text.split('\n').filter((l) => l.trim() && !/^\s*(\/\/|\/?\*)/.test(l)).length,
      injectable: /@Injectable\(/.test(text),
    });
  }

  const edges = new Map();
  const add = (from, toFile) => {
    if (!inApp(toFile) || rel(toFile) === from) return;
    edges.set(`${from}>${rel(toFile)}`, { from, to: rel(toFile) });
  };
  const moduleFile = (spec) => checker.getSymbolAtLocation(spec)?.declarations?.[0]?.getSourceFile().fileName;

  for (const sf of program.getSourceFiles()) {
    if (!inApp(sf.fileName)) continue;
    const from = rel(sf.fileName);
    const isBarrel = path.basename(from) === 'index.ts';
    if (isBarrel) { nodes.delete(from); continue; }
    const visit = (node) => {
      if (ts.isImportDeclaration(node) || (ts.isExportDeclaration(node) && node.moduleSpecifier)) {
        const elements = node.importClause?.namedBindings?.elements ?? node.exportClause?.elements;
        for (const el of elements ?? []) {
          let symbol = checker.getSymbolAtLocation(el.name);
          if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
          for (const d of symbol?.declarations ?? []) add(from, d.getSourceFile().fileName);
        }
      }
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        const target = moduleFile(node.arguments[0]);
        if (target) add(from, target);
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }
  return { nodes: [...nodes.values()].sort((a, b) => a.file.localeCompare(b.file)), edges: [...edges.values()].sort((a, b) => (a.from + a.to).localeCompare(b.from + b.to)) };
}
