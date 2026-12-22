import type { RequestHandler } from './$types';
import { readJsonBody, requireId, requireText } from '#lib/validation.server.ts';
import {
	createFolder,
	renameFolder,
	deleteFolder,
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

/**
 * Deletes folder and all of its sub-folders and files contained
 */

export const DELETE: RequestHandler = async ({ request, locals }) => {
	const userId = requireUserId(locals);
	const body = await readJsonBody(request);

	const type = requireItemType(body.type);
	const folderId = requireId(body.folderId);

	await deleteFolder(userId, type, folderId);

	return Response.json({ status: 204 });
};

export const PATCH: RequestHandler = async ({ request, locals }) => {
	const userId = requireUserId(locals);
	const body = await readJsonBody(request);

	const type = requireItemType(body.type);
	const folderId = requireId(body.folderId);
	const parentId =
		body.parent_id === null || body.parent_id === undefined
			? null
			: requireId(body.parent_id, 'parent_id');
	const name = requireText(body.name, 'name', MAX_FOLDER_NAME_LENGTH);

	return Response.json(await renameFolder(userId, type, folderId, name, parentId), { status: 200 });
};
