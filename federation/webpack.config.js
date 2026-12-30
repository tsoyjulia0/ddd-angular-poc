const path = require('node:path');
const { ModuleFederationPlugin } = require('webpack').container;

/**
 * One configuration for every federated build. The Angular project name encodes
 * the variant and the role: ddd-shell, ddd-orders, split-shell, splitcore-users...
 *   ddd        contexts of the DDD version; contracts and shared kernel are singletons
 *   split      layered version cut by route; only framework packages are shared
 *   splitcore  layered version cut by route; core/services are also shared singletons
 */
module.exports = (config, _options, target) => {
  const [variant, role] = target.project.split('-');
  const root = path.resolve(__dirname, '..');
  const { dependencies } = require('../package.json');
  // The shell is the only provider of framework packages. A remote that brought
  // its own copy of an Angular entry point would create a second framework runtime.
  const singleton = (name) => ({ singleton: true, strictVersion: true, requiredVersion: dependencies[name], ...(role === 'shell' ? {} : { import: false }) });

  const shared = Object.fromEntries(
    ['@angular/core', '@angular/core/primitives/signals', '@angular/core/primitives/di', '@angular/core/rxjs-interop', '@angular/common', '@angular/common/http',
     '@angular/forms', '@angular/platform-browser', '@angular/router', 'rxjs', 'rxjs/operators']
      .map((key) => [key, singleton(key.startsWith('@') ? key.split('/').slice(0, 2).join('/') : key.split('/')[0])]));

  const localSingleton = (file) => ({ import: path.join(root, file), singleton: true, requiredVersion: false, version: process.env.RELEASE_VERSION ?? '0.0.0' });
  if (variant === 'ddd') {
    shared['@contracts'] = localSingleton('apps/ddd/src/app/contracts/index.ts');
    shared['@shared'] = localSingleton('apps/ddd/src/app/shared/index.ts');
  }
  if (variant === 'splitcore') {
    for (const name of ['auth', 'cart', 'notification', 'order', 'product', 'user']) {
      const file = path.join(root, `apps/layered/src/app/core/services/${name}.service.ts`);
      shared[file] = { singleton: true, requiredVersion: false, version: process.env.RELEASE_VERSION ?? '0.0.0', shareKey: `core/${name}` };
    }
  }

  const exposed = variant === 'ddd' ? `apps/ddd/src/app/domains/${role}/public-api.ts` : `apps/layered/src/app/remotes/${role}.ts`;
  config.output = { ...config.output, uniqueName: target.project, publicPath: 'auto', scriptType: 'module' };
  config.optimization = { ...config.optimization, runtimeChunk: false };
  config.experiments = { ...config.experiments, outputModule: true };
  config.plugins.push(
    new ModuleFederationPlugin({
      name: target.project.replace('-', '_'),
      library: { type: 'module' },
      ...(role === 'shell' ? {} : { filename: 'remoteEntry.js', exposes: { './public-api': path.join(root, exposed) } }),
      shared,
    }),
  );
  return config;
};
