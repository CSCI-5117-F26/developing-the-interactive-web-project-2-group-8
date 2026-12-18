import { error } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { RequestHandler } from './$types';
import { auth } from '#lib/auth.server.ts';
import { db, mongo_client } from '#lib/mongo.server.ts';
import { removePublicRegexOwnership } from '#lib/publicRegexes.server.ts';
import { requireUserId } from '#lib/userItems.server.ts';
import { readJsonBody, requireBoolean, requireText } from '#lib/validation.server.ts';

const MAX_FIELD_LENGTH = 200;

export const POST: RequestHandler = async ({ request }) => {
	const body = await readJsonBody(request);

	try {
		if (body.edit === 'name') {
			const name = requireText(body.name, 'Username', MAX_FIELD_LENGTH);
			await auth.api.updateUser({ body: { name: name }, headers: request.headers });
		}
	} catch (e) {
		if (e instanceof APIError) {
			error(e.statusCode, e.body?.message ?? e.message);
		}
		throw e;
	}

	return Response.json({ ok: true });
};

export const DELETE: RequestHandler = async ({ locals, request }) => {
	const userId = requireUserId(locals);
	const body = await readJsonBody(request);
	const password = body.password;
	if (typeof password !== 'string' || !password || password.length > MAX_FIELD_LENGTH) {
		error(400, 'Enter your account password');
	}
	const deletePublicRegexes =
		body.deletePublicRegexes === undefined
			? false
			: requireBoolean(body.deletePublicRegexes, 'deletePublicRegexes');

	try {
		await auth.api.verifyPassword({
			body: { password },
			headers: request.headers
		});
	} catch (e) {
		if (e instanceof APIError) {
			error(e.statusCode, e.body?.message ?? e.message);
		}
		throw e;
	}

	await mongo_client.withSession((session) =>
		session.withTransaction(async () => {
			const deleted = await db.collection('user').deleteOne({ _id: userId }, { session });
			if (deleted.deletedCount === 0) error(404, 'Account not found');

			const userFilter = { userId: { $in: [userId, userId.toHexString()] } };
			await db.collection('session').deleteMany(userFilter, { session });
			await db.collection('account').deleteMany(userFilter, { session });
			await removePublicRegexOwnership(userId, deletePublicRegexes, session);
		})
	);
	await auth.api.signOut({ headers: request.headers });

	return Response.json({ ok: true });
};
