// https://svelte.dev/docs/kit/service-workers
import { self } from '$app/service-worker';
import { version } from '$app/env';
import { immutable, assets } from '$app/manifest';
import { asset } from '$app/paths';

const scope = new URL(self.registration.scope);
const CACHE_PREFIX = `regextra-offline:${scope.pathname}:`;
const CACHE = CACHE_PREFIX + version;
const OFFLINE_PAGE = asset('offline.html');
const MATCH = new URL('match', scope).pathname;
const API_PATH = new URL('api', scope).pathname;
const OFFLINE_TOOLS = [
	MATCH,
	new URL('substitution', scope).pathname,
	new URL('extraction', scope).pathname
];

const CACHE_FIRST = [
	...immutable.map(({ path }) => new URL(path.replace(/^\//, ''), scope).pathname),
	...assets.map(({ path }) => asset(path)),
	// https://svelte.dev/docs/kit/load#Rerunning-load-functions
	...OFFLINE_TOOLS.map((path) => path + '/__data.json')
];

self.addEventListener('install', (event) => {
	async function addFilesToCache() {
		const cache = await caches.open(CACHE);
		await cache.addAll([...CACHE_FIRST, ...OFFLINE_TOOLS]);
	}

	event.waitUntil(addFilesToCache());
});

self.addEventListener('activate', (event) => {
	async function deleteOldCaches() {
		for (const key of await caches.keys()) {
			if (key.startsWith(CACHE_PREFIX) && key !== CACHE) await caches.delete(key);
		}
		await self.clients.claim();
	}

	event.waitUntil(deleteOldCaches());
});

self.addEventListener('fetch', (event) => {
	if (event.request.method !== 'GET') return;

	const url = new URL(event.request.url);
	if (url.origin !== scope.origin) return;
	if (url.pathname === API_PATH || url.pathname.startsWith(API_PATH + '/')) return;

	const useCacheFirst = CACHE_FIRST.includes(url.pathname);
	if (!useCacheFirst && event.request.mode !== 'navigate') return;

	async function respond() {
		if (useCacheFirst) {
			const cache = await caches.open(CACHE);
			const response = await cache.match(url.pathname);

			if (response) {
				return response;
			}
		}

		try {
			return await fetch(event.request);
		} catch (error) {
			if (event.request.mode !== 'navigate') throw error;

			const pathname = url.pathname.replace(/\/$/, '');
			if (pathname === scope.pathname.replace(/\/$/, '')) {
				// https://developer.mozilla.org/en-US/docs/Web/API/Response/redirect_static
				return Response.redirect(new URL(MATCH, scope.origin), 302);
			}
			if (OFFLINE_TOOLS.includes(pathname)) {
				const page = await caches.match(pathname, { cacheName: CACHE });
				if (page) return page;
			}

			const response = await caches.match(OFFLINE_PAGE, { cacheName: CACHE });
			if (!response) throw error;

			const baseHref = scope.href.replaceAll('&', '&amp;');
			const html = (await response.text()).replace(
				'<base href="./" />',
				() => `<base href="${baseHref}" />`
			);
			return new Response(html, {
				status: 503,
				headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
			});
		}
	}

	event.respondWith(respond());
});
