import { error } from '@sveltejs/kit';
import { ObjectId } from 'mongodb';
import type { RequestHandler } from './$types';
import { db } from '#lib/mongo.server.ts';
import { MAX_LENGTH, readJsonBody, requireText } from '#lib/validation.server.ts';

type SavedRegex = { id: string; expression: string };

//Save regex to user object in DB.
export const PATCH: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) error(401, 'You must be logged in to save');

	const body = await readJsonBody(request);
	const expression = requireText(body.expression, 'Expression', MAX_LENGTH);

	// Better Auth's Mongo adapter stores user ids as ObjectIds.
	if (!ObjectId.isValid(locals.user.id)) error(400, 'Invalid user id');
	const saved: SavedRegex = { id: crypto.randomUUID(), expression };

	const result = await db
		.collection<{ _id: ObjectId; regex?: SavedRegex[] }>('user')
		.updateOne({ _id: new ObjectId(locals.user.id) }, { $push: { regex: saved } });

	if (result.matchedCount === 0) error(404, 'User not found');

	return Response.json(saved);
};
