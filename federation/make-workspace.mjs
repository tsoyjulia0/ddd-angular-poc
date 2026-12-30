// Generates angular.json: two monoliths plus three federated variants
// (a shell and four remotes each). Run: npm run workspace
import { writeFileSync } from 'node:fs';

const domains = ['auth', 'users', 'catalog', 'orders'];
const projects = {};
const base = (app) => ({ index: `apps/${app}/src/index.html`, polyfills: [], styles: ['mock-api/styles.css'] });

for (const app of ['layered', 'ddd']) {
  projects[app] = {
    projectType: 'application', root: `apps/${app}`, sourceRoot: `apps/${app}/src`, prefix: 'app',
    architect: {
      build: { builder: '@angular-devkit/build-angular:browser', options: { ...base(app), main: `apps/${app}/src/main.ts`, tsConfig: `apps/${app}/tsconfig.app.json`, outputPath: `dist/${app}`, statsJson: true, outputHashing: 'none' } },
      serve: { builder: '@angular-devkit/build-angular:dev-server', options: { buildTarget: `${app}:build:development` } },
    },
  };
  projects[app].architect.build.configurations = { development: { optimization: false, buildOptimizer: false, aot: true, sourceMap: true, namedChunks: true, statsJson: false } };
}

const swap = {
  ddd: { replace: 'apps/ddd/src/app/shell/domain-loaders.ts', with: 'apps/ddd/src/app/shell/domain-loaders.remote.ts' },
  layered: { replace: 'apps/layered/src/app/app.routes.ts', with: 'apps/layered/src/app/app.routes.remote.ts' },
};
for (const variant of ['ddd', 'split', 'splitcore']) {
  const app = variant === 'ddd' ? 'ddd' : 'layered';
  for (const role of ['shell', ...domains]) {
    const shell = role === 'shell';
    projects[`${variant}-${role}`] = {
      projectType: 'application', root: `apps/${app}`, sourceRoot: `apps/${app}/src`, prefix: 'app',
      architect: {
        build: {
          builder: '@angular-builders/custom-webpack:browser',
          options: {
            ...base(app), ...(shell ? {} : { styles: [] }),
            main: shell ? `apps/${app}/src/main.federated.ts` : 'federation/remote-main.ts',
            tsConfig: `apps/${app}/tsconfig.federated.json`,
            outputPath: `dist/${variant}-mfe${shell ? '' : `/remotes/${role}`}`,
            deleteOutputPath: shell,
            fileReplacements: shell ? [swap[app]] : [],
            customWebpackConfig: { path: 'federation/webpack.config.js' },
            statsJson: true, outputHashing: "none", commonChunk: false, extractLicenses: false,
          },
        },
      },
    };
  }
}
writeFileSync('angular.json', JSON.stringify({ $schema: './node_modules/@angular/cli/lib/config/schema.json', version: 1, cli: { analytics: false }, projects }, null, 2) + '\n');
