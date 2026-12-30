declare const __webpack_init_sharing__: (scope: string) => Promise<void>;
declare const __webpack_share_scopes__: { default: unknown };

interface Container {
  init(scope: unknown): Promise<void>;
  get(module: string): Promise<() => unknown>;
}

const containers = new Map<string, Promise<Container>>();

async function initContainer(name: string): Promise<Container> {
  await __webpack_init_sharing__('default');
  const container: Container = await import(/* webpackIgnore: true */ `/remotes/${name}/remoteEntry.js`);
  await container.init(__webpack_share_scopes__.default);
  return container;
}

/** Loads the public API of a remote through webpack Module Federation. */
export async function loadRemote<T>(name: string): Promise<T> {
  if (!containers.has(name)) containers.set(name, initContainer(name));
  const factory = await (await containers.get(name)!).get('./public-api');
  return factory() as T;
}
