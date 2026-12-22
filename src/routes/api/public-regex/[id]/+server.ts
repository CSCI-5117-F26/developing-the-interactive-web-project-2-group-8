import { error, json } from '@sveltejs/kit';
import { ObjectId } from 'mongodb';
import { getPublicWorkspace } from '#lib/publicRegexes.server.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	if (!ObjectId.isValid(params.id)) error(404, 'Published workspace not found');

	const workspace = await getPublicWorkspace(new ObjectId(params.id));
	if (!workspace) error(404, 'Published workspace not found');

	return json(workspace, { headers: { 'cache-control': 'no-store' } });
};
