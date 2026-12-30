// Measures an Angular application the author developed earlier (an internship
// platform written before this study) with the same definitions, to compare
// the coupling density of the layered variant with a real project.
// Usage: node analysis/reference-app.mjs <path to the Angular project>
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { buildGraph, root } from './graph.mjs';
import { measure } from './structure.mjs';

const project = path.resolve(process.argv[2]);
const rules = [
  [/core\/(guards|interceptors)\/|user\.(service|model)|components\/login|user-registration|user-confirmation/, 'identity'],
  [/(company|review)\.(service|model)|components\/company\/(?!create-vacancy)|company-profile|company-home/, 'company'],
  [/(vacancy|apply)\.(service|model|enum)|components\/vacancy\/|create-vacancy|student-applies/, 'vacancy'],
  [/resume\.service|components\/resumes\/|user-profile|student-statistics/, 'candidate'],
  [/(tests|quiz)\.service|components\/quiz\//, 'assessment'],
  [/chat\.service|components\/chats\//, 'messaging'],
  [/(university|news)\.(service|model)|components\/news\/|university-(profile|home|registration)/, 'campus'],
  [/shared\/ui\/(header|footer|forbidden)/, 'shell'],
  [/notification|shared\//, 'shared'],
  [/./, 'shell'],
];
const domains = ['identity', 'company', 'vacancy', 'candidate', 'assessment', 'messaging', 'campus'];
const graph = buildGraph(null, {
  app: path.join(project, 'src/app'),
  configPath: path.join(project, 'tsconfig.app.json'),
  options: { paths: { 'src/*': [path.join(project, 'src/*')] }, typeRoots: [] },
  owner: (file) => rules.find(([pattern]) => pattern.test(file))[1],
});
const result = measure(graph, domains);
writeFileSync(path.join(root, 'results/reference-app.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
