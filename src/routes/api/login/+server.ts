import { error } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import { ObjectId } from 'mongodb';
import type { RequestHandler } from './$types';
import { auth } from '#lib/auth.server.ts';
import { saveAccountThemes } from '#lib/themeSettings.server.ts';
import { parseAccountThemeSettings } from '#lib/themes.ts';
import { readJsonBody, requireText } from '#lib/validation.server.ts';

const MAX_FIELD_LENGTH = 200;

export const POST: RequestHandler = async ({ request }) => {
	const body = await readJsonBody(request);
	const email = requireText(body.email, 'Email', MAX_FIELD_LENGTH);
	const password = requireText(body.password, 'Password', MAX_FIELD_LENGTH);

	try {
		if (body.create === true) {
			const name = requireText(body.name, 'Username', MAX_FIELD_LENGTH);
			const account = await auth.api.signUpEmail({ body: { name, email, password } });
			if (body.themeSettings !== undefined) {
				const settings = parseAccountThemeSettings(body.themeSettings);
				if (!settings || !account.token || !ObjectId.isValid(account.user.id)) {
					return Response.json({ ok: true, themeImported: false });
				}
				try {
					await saveAccountThemes(new ObjectId(account.user.id), null, settings);
				} catch {
					return Response.json({ ok: true, themeImported: false });
				}
			}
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
