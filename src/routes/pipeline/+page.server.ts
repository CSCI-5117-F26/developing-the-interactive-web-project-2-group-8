import type { PageServerLoad } from './$types';
import { listItems, requireUserId } from '#lib/userItems.server.ts';

export const load: PageServerLoad = async ({ locals, depends }) => {
	// Refreshed when the Load / Add Regex popups open.
	depends('app:pipeline-library');

	const userId = requireUserId(locals);
	const [regexes, pipelines] = await Promise.all([
		listItems(userId, 'regex'),
		listItems(userId, 'pipeline')
	]);
	return { regexes, pipelines };
};
