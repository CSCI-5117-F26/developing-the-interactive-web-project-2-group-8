import { auth } from '#lib/auth.server.js';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { building } from '$app/env';
import { redirect } from '@sveltejs/kit';

const PRIVATE_ROUTES = new Set([
	'/match',
	'/substitution',
	'/extraction',
	'/pipeline',
	'/explore',
	'/library'
]);
const ENTRY_ROUTES = new Set(['/', '/login']);

export async function handle({ event, resolve }) {
	const session = await auth.api.getSession({
		headers: event.request.headers
	});

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}

	const isAuthApi = event.url.pathname.startsWith('/api/auth');

	if (!isAuthApi && !event.locals.user && PRIVATE_ROUTES.has(event.route.id ?? '')) {
		redirect(303, '/');
	}

	return svelteKitHandler({ event, resolve, auth, building });
}
