import type { RequestHandler } from './$types';
import { MAX_LENGTH, readJsonBody, requireId, requireText } from '#lib/validation.server.ts';
import { createItem, requireData, requireItemType, requireUserId } from '#lib/userItems.server.ts';

/**
 * Creates an entry for an IData item (fromIDataConsumer / TestStringDataConsumer) in the user document.
 * Body structure should be: { type: 'regex' | 'test_string' | 'pipeline', name: string, data: string, uuid?: string }
 * UUID defaults to a new one, so the client can keep the id it already generated.
 */
export const POST: RequestHandler = async ({ request, locals }) => {
	const userId = requireUserId(locals);
	const body = await readJsonBody(request);

	const type = requireItemType(body.type);
	const item = {
		id: body.uuid === undefined ? crypto.randomUUID() : requireId(body.uuid, 'uuid'),
		name: requireText(body.name, 'name', MAX_LENGTH),
		data: requireData(body.data)
	};

	return Response.json(await createItem(userId, type, item), { status: 201 });
};
