// Assigns every source file to an owner. The rule is functional, not structural:
// a file belongs to the business area whose concept it implements, whatever
// folder it is in. The same four business domains are used for both variants.
export const DOMAINS = ['auth', 'users', 'catalog', 'orders'];

const layered = [
  [/core\/(guards|interceptors)\//, 'auth'],
  [/core\/(models|services)\/auth\./, 'auth'],
  [/core\/(models|services)\/user\./, 'users'],
  [/core\/(models|services)\/product\./, 'catalog'],
  [/core\/(models|services)\/(cart|order)\./, 'orders'],
  [/core\/(models|services)\/notification\./, 'shared'],
  [/features\/components\/(login|register)\//, 'auth'],
  [/features\/components\/(user-profile|user-list)\//, 'users'],
  [/features\/components\/(product-list|product-details)\//, 'catalog'],
  [/features\/components\/(cart|checkout|order-history|order-details)\//, 'orders'],
  [/shared\/ui\/product-card/, 'catalog'],
  [/shared\/ui\/header/, 'shell'],
  [/shared\//, 'shared'],
  [/./, 'shell'],
];

const ddd = [
  [/^domains\/(\w+)\//, (m) => m[1]],
  [/^contracts\//, 'contracts'],
  [/^shared\//, 'shared'],
  [/./, 'shell'],
];

export function ownerOf(variant, file) {
  for (const [pattern, owner] of variant === 'ddd' ? ddd : layered) {
    const match = file.match(pattern);
    if (match) return typeof owner === 'function' ? owner(match) : owner;
  }
}

/** Contracts live in a neutral folder but each one is published by a context. */
export function publisherOf(variant, file) {
  if (/contracts\/session/.test(file)) return 'auth';
  if (/contracts\/customer/.test(file)) return 'users';
  if (/contracts\/product/.test(file)) return 'catalog';
  return ownerOf(variant, file);
}
