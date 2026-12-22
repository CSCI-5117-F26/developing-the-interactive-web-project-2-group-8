import type { RequestHandler } from './$types';
import { MAX_LENGTH, readJsonBody, requireId, requireText } from '#lib/validation.server.ts';
import { createItem, requireData, requireItemType, requireUserId } from '#lib/userItems.server.ts';

/**
 * Creates an entry for an IData item (fromIDataConsumer / TestStringDataConsumer) in the user document.
 * Body structure should be: { type: 'regex' | 'test_string' | 'pipeline', name: string, data: string, uuid?: string, folder_id?: string | null }
 * UUID defaults to a new one, so the client can keep the id it already generated.
 * folder_id defaults to the library root.
 */
export const POST: RequestHandler = async ({ request, locals }) => {
	const userId = requireUserId(locals);
	const body = await readJsonBody(request);

	const type = requireItemType(body.type);
	const item = {
		id: body.uuid === undefined ? crypto.randomUUID() : requireId(body.uuid, 'uuid'),
		name: requireText(body.name, 'name', MAX_LENGTH),
		data: requireData(body.data),
		folder_id:
			body.folder_id === undefined || body.folder_id === null
				? null
				: requireId(body.folder_id, 'folder_id')
	};

	return Response.json(await createItem(userId, type, item), { status: 201 });
};
