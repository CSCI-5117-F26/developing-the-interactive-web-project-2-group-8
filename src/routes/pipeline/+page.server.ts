import type { PageServerLoad } from './$types';
import { listLibrary, requireUserId } from '#lib/userItems.server.ts';

export const load: PageServerLoad = async ({ locals, depends }) => {
	// Refreshed when the Load / Add Regex popups open, and after creating a folder in them.
	depends('app:pipeline-library');

	const userId = requireUserId(locals);
	const [regexes, pipelines] = await Promise.all([
		listLibrary(userId, 'regex'),
		listLibrary(userId, 'pipeline')
	]);
	return { regexes, pipelines };
};
