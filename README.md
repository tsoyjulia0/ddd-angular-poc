# DDD bounded contexts in a microfrontend-ready Angular application

Proof of concept for the paper *Applying Domain-Driven Design Principles to Improve
Software Architecture in Microfrontend-Ready Angular Applications*.

One online shop (authentication, users, catalog, orders) is implemented in two
architectures with the same behaviour, and each is split into microfrontends.

| Variant | Source | What it shows |
|---|---|---|
| `layered` | `apps/layered` | Traditional `core / features / shared` structure |
| `ddd` | `apps/ddd` | Bounded contexts, contracts, shared kernel (modular monolith) |
| `split-mfe` | `apps/layered` | Layered code cut into remotes by route; only Angular is shared |
| `splitcore-mfe` | `apps/layered` | The same cut, with `core/services` also shared as singletons |
| `ddd-mfe` | `apps/ddd` | One remote per bounded context |

## Run

```bash
npm install            # brings its own Node.js 24, the system version does not matter
npm run start:ddd      # DDD version, http://localhost:4201
npm run start:layered  # layered version, http://localhost:4200
npm run build && npm run start:mfe   # microfrontends, http://localhost:4300
npm run experiment     # everything: 17 builds, boundary check, e2e, metrics,
                       # independent releases -> results/ (about 10 minutes)
```

Google Chrome is needed for `npm run e2e`. If `npm install` reports root-owned
files in the cache, run `npm install --cache ./.npm-cache`.
Accounts: `customer@shop.kz` and `admin@shop.kz`, password `secret`. The backend is
an in-memory interceptor (`mock-api/`), so data resets when the page reloads.

## Structure of the DDD version

```
apps/ddd/src/app
├── contracts/   ports, events and widget names that contexts publish
├── shared/      shared kernel: notifications, money format, guards, widget slot
├── domains/{auth,users,catalog,orders}
│   ├── domain/          model and pure business rules
│   ├── application/     facades (use cases)
│   ├── infrastructure/  API access
│   ├── presentation/    pages and widgets
│   └── public-api.ts    the only entry point, exposed as the remote module
└── shell/       composition root; domain-loaders.ts selects chunks or remotes
```

`npm run check` fails if a context imports another context. Moving from the
monolith to microfrontends replaces one source file: `domain-loaders.ts`.

## Metrics

| Metric | Definition | Script |
|---|---|---|
| Cross-domain dependencies | File-to-file imports between two different business domains | `structure.mjs` |
| Shared services | Injectables imported by at least two business domains | `structure.mjs` |
| Propagation cost | Density of the transitive dependency matrix (MacCormack et al., 2006) | `structure.mjs` |
| Extraction closure | Files of other domains reachable from the files of a domain | `structure.mjs` |
| Change impact | Rename each public member, recompile, record which domains break | `change-impact.mjs` |
| Units per file | Number of deployed bundles that contain a business source file | `deployables.mjs` |
| Independently releasable | Business file shipped only by the remote of its own domain | `deployables.mjs` |
| Independent release | Change one domain, rebuild only its remote, check in the browser that users see it | `e2e/independent-release.mjs` |

`npm run release` edits source files temporarily and restores them.

`analysis/ownership.mjs` assigns files to domains. `analysis/reference-app.mjs`
applies the structural metrics to another Angular project.
