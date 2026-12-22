import type { RequestHandler } from './$types';
import { listLibrary, requireItemType, requireUserId } from '#lib/userItems.server.ts';

// Folders and item summaries of one type, for library views that aren't fed by a page load.
export const GET: RequestHandler = async ({ params, locals }) => {
	const userId = requireUserId(locals);
	const type = requireItemType(params.type);

	return Response.json(await listLibrary(userId, type));
};
