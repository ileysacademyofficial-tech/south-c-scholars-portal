// Build shim for the `cloudflare:workers` module that Base44's managed error-capture file imports.
// The build prerenders the pages in Node, so the env comes from process.env and waitUntil keeps the promise alive.
export const env = typeof process !== "undefined" ? process.env : {};

export function waitUntil(promise) {
  Promise.resolve(promise).catch(() => {});
}
