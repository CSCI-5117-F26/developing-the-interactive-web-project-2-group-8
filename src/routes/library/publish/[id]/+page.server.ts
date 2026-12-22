import { createHash } from 'node:crypto';
import { resolve } from '$app/paths';
import { fail, redirect } from '@sveltejs/kit';
import { publishRegex } from '#lib/publicRegexes.server.ts';
import { getItem, requireData, requireUserId, type SavedItem } from '#lib/userItems.server.ts';
import { requireId } from '#lib/validation.server.ts';
import type { Actions, PageServerLoad } from './$types';

function workspaceRevision(item: SavedItem) {
	return createHash('sha256')
		.update(JSON.stringify([item.name, item.data]))
		.digest('hex');
}

export const load: PageServerLoad = async ({ locals, params, setHeaders }) => {
	setHeaders({ 'cache-control': 'private, no-store' });

	const userId = requireUserId(locals);
	const item = await getItem(userId, 'regex', requireId(params.id));
	return {
		workspace: {
			name: item.name ?? 'Untitled',
			data: item.data,
			revision: workspaceRevision(item)
		}
	};
};

export const actions: Actions = {
	default: async ({ locals, params, request }) => {
		const userId = requireUserId(locals);
		const id = requireId(params.id);
		const item = await getItem(userId, 'regex', id);
		const form = await request.formData();

		if (form.get('revision') !== workspaceRevision(item)) {
			return fail(409, {
				message: 'This workspace changed. Reload the page to review the updated preview.'
			});
		}

		const pattern = requireData(form.get('pattern'), 'Pattern');
		const flags = requireData(form.get('flags'), 'Flags');
		if (!pattern || flags.length > 8) {
			return fail(400, { message: 'Enter a valid regular expression before publishing.' });
		}
		try {
			new RegExp(pattern, flags);
		} catch {
			return fail(400, { message: 'This regular expression is invalid.' });
		}

		try {
			const snapshot = JSON.parse(item.data);
			if (!Array.isArray(snapshot?.blocks?.blocks) || snapshot.blocks.blocks.length === 0) {
				return fail(400, { message: 'This saved workspace has no blocks to publish.' });
			}
		} catch {
			return fail(400, { message: 'The saved workspace is invalid.' });
		}

		await publishRegex(userId, id, { name: item.name ?? 'Untitled', pattern, flags }, item.data);
		redirect(303, resolve('/explore'));
	}
};
