import { error } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { RequestHandler } from './$types';
import { auth } from '#lib/auth.server.ts';
import { readJsonBody, requireText } from '#lib/validation.server.ts';

const MAX_FIELD_LENGTH = 200;

export const POST: RequestHandler = async ({ request }) => {
	const body = await readJsonBody(request);
	const email = requireText(body.email, 'Email', MAX_FIELD_LENGTH);
	const password = requireText(body.password, 'Password', MAX_FIELD_LENGTH);

	try {
		if (body.create === true) {
			const name = requireText(body.name, 'Username', MAX_FIELD_LENGTH);
			await auth.api.signUpEmail({ body: { name, email, password } });
		} else {
			await auth.api.signInEmail({ body: { email, password } });
		}
	} catch (e) {
		if (e instanceof APIError) {
			error(e.statusCode, e.body?.message ?? e.message);
		}
		throw e;
	}

	return Response.json({ ok: true });
};

export const DELETE: RequestHandler = async ({ request }) => {
	try {
		await auth.api.signOut({ headers: request.headers });
	} catch (e) {
		if (e instanceof APIError) {
			error(e.statusCode, e.body?.message ?? e.message);
		}
		throw e;
	}

	return Response.json({ ok: true });
};
