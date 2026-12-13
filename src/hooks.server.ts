import { auth } from '#lib/auth.server.js';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { building } from '$app/env';
import { resolve as resolveRoute } from '$app/paths';
import { redirect, type Handle } from '@sveltejs/kit';

const PRIVATE_ROUTES = new Set([
	'/match',
	'/substitution',
	'/extraction',
	'/pipeline',
	'/explore',
	'/library'
]);
const ENTRY_ROUTES = new Set(['/', '/login']);

export const handle: Handle = async ({ event, resolve }) => {
	const session = await auth.api.getSession({
		headers: event.request.headers
	});

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}

	const routeId = event.route.id ?? '';
	if (!event.locals.user && PRIVATE_ROUTES.has(routeId)) {
		redirect(303, resolveRoute('/'));
	}
	if (event.locals.user && ENTRY_ROUTES.has(routeId)) {
		redirect(303, resolveRoute('/match'));
	}

	return svelteKitHandler({ event, resolve, auth, building });
};
