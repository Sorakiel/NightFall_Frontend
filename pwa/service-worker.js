/* global self, caches, URL, Request, fetch */

const { version, files } = self.nightfallBuild
const scope = new URL(self.registration.scope)
const prefix = `nightfall:${scope.pathname}:`
const cacheName = prefix + version
const shell = new URL('index.html', scope).href
const assets = new Set(files.map((file) => new URL(file, scope).href))

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(cacheName)
			.then((cache) =>
				cache.addAll(
					[...assets].map((url) => new Request(url, { cache: 'reload' })),
				),
			),
	)
})

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches.keys().then(async (names) => {
			await Promise.all(
				names
					.filter((name) => name.startsWith(prefix) && name !== cacheName)
					.map((name) => caches.delete(name)),
			)
			await self.clients.claim()
		}),
	)
})

self.addEventListener('fetch', (event) => {
	const { request } = event
	if (request.method !== 'GET') return

	const url = new URL(request.url)
	const isAppPage =
		request.mode === 'navigate' &&
		url.origin === scope.origin &&
		(url.pathname === scope.pathname || url.href === shell)
	const cachedUrl = isAppPage ? shell : request.url

	// Маршруты приложения находятся после #. API всегда обслуживает сеть.
	if (!assets.has(cachedUrl)) return

	event.respondWith(
		caches
			.match(cachedUrl, { cacheName })
			.then((response) => response ?? fetch(request)),
	)
})
