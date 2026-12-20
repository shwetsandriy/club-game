import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const manifest = JSON.parse(await readFile("dist/.vite/manifest.json", "utf8"));
const files = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  ...(await readdir("dist/icons")).map((file) => "./icons/" + file),
  ...(await readdir("dist/art")).map((file) => "./art/" + file),
  ...Object.values(manifest)
    .flatMap((entry) => [entry.file, ...(entry.css ?? [])])
    .map((file) => "./" + file),
];
const urls = [...new Set(files)];
const hash = createHash("sha256");
for (const url of urls.slice(1)) {
  hash.update(url);
  hash.update(await readFile("dist/" + url.slice(2)));
}
await writeFile(
  "dist/sw.js",
  `
const prefix = 'hotel-' + self.registration.scope + '-';
const cacheName = prefix + '${hash.digest("hex").slice(0, 16)}';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(${JSON.stringify(urls)})));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    // Precached same-origin files are static and have no request-specific variants.
    (await cache.match(event.request, { ignoreVary: true })) ||
    (event.request.mode === 'navigate' ? await cache.match('./index.html') : undefined) ||
    fetch(event.request)
  ));
});
`,
);
