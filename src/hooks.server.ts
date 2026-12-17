import { auth } from '#lib/auth.server.js';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { building } from '$app/env';
import { resolve as resolveRoute } from '$app/paths';
import { redirect, type Handle } from '@sveltejs/kit';

const PRIVATE_ROUTES = new Set(['/pipeline', '/library', '/library/publish/[id]']);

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
		redirect(303, resolveRoute('/login'));
	}
	if (event.locals.user && routeId === '/login') {
		redirect(303, resolveRoute('/match'));
	}

	return svelteKitHandler({ event, resolve, auth, building });
};
