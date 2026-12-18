import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAccountThemes, saveAccountThemes } from '#lib/themeSettings.server.ts';
import { parseAccountThemeSettings } from '#lib/themes.ts';
import { requireUserId } from '#lib/userItems.server.ts';
import { readJsonBody, requireId } from '#lib/validation.server.ts';

export const GET: RequestHandler = async ({ locals, setHeaders }) => {
	setHeaders({ 'cache-control': 'no-store' });
	return json(await getAccountThemes(requireUserId(locals)));
};

export const PUT: RequestHandler = async ({ locals, request, setHeaders }) => {
	setHeaders({ 'cache-control': 'no-store' });
	const userId = requireUserId(locals);
	const body = await readJsonBody(request);
	if (body.userId !== userId.toHexString()) error(403, 'The signed-in account has changed');

	const revision = body.revision === null ? null : requireId(body.revision, 'Theme revision');
	const settings = parseAccountThemeSettings(body.settings);
	if (!settings) error(400, 'Invalid theme settings. Accounts can save up to 100 custom themes.');

	return json(await saveAccountThemes(userId, revision, settings));
};
