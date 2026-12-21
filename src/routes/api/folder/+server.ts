import type { RequestHandler } from './$types';
import { readJsonBody, requireId, requireText } from '#lib/validation.server.ts';
import {
	createFolder,
	MAX_FOLDER_NAME_LENGTH,
	requireItemType,
	requireUserId
} from '#lib/userItems.server.ts';

/**
 * Creates a folder in the user's library.
 * Body structure should be: { type: 'regex' | 'test_string' | 'pipeline', name: string, parent_id: string | null }
 * Responds 409 if the parent already has a folder with that name (case ignored).
 */
export const POST: RequestHandler = async ({ request, locals }) => {
	const userId = requireUserId(locals);
	const body = await readJsonBody(request);

	const type = requireItemType(body.type);
	const name = requireText(body.name, 'name', MAX_FOLDER_NAME_LENGTH);
	const parentId =
		body.parent_id === null || body.parent_id === undefined
			? null
			: requireId(body.parent_id, 'parent_id');

	return Response.json(await createFolder(userId, type, name, parentId), { status: 201 });
};
