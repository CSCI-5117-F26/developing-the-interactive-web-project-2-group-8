import { error } from '@sveltejs/kit';
import type { ClientSession, ObjectId } from 'mongodb';
import { db, mongo_client } from '#lib/mongo.server.ts';

type PublicRegex = {
	name: string;
	pattern: string;
	flags: string;
};

type PublishedRegex = PublicRegex & {
	owner_id?: ObjectId;
	workspace_id?: string;
	workspace_data?: string;
	published_at?: Date;
};

const publicRegexes = () => db.collection<PublishedRegex>('public_regexes');

export async function listPublicRegexes(limit: number) {
	const regexes = await publicRegexes()
		.find<PublicRegex & { _id: ObjectId; hasWorkspace: boolean }>(
			{},
			{
				projection: {
					_id: 1,
					name: 1,
					pattern: 1,
					flags: 1,
					hasWorkspace: { $eq: [{ $type: '$workspace_data' }, 'string'] }
				}
			}
		)
		.sort({ published_at: -1, _id: -1 })
		.limit(limit)
		.toArray();

	return regexes.map(({ _id, name, pattern, flags, hasWorkspace }) => ({
		id: _id.toHexString(),
		name,
		pattern,
		flags,
		hasWorkspace
	}));
}

export async function getPublicWorkspace(id: ObjectId) {
	const published = await publicRegexes().findOne<Pick<PublishedRegex, 'name' | 'workspace_data'>>(
		{ _id: id, workspace_data: { $type: 'string' } },
		{ projection: { _id: 0, name: 1, workspace_data: 1 } }
	);
	if (!published || typeof published.workspace_data !== 'string') return null;
	return { name: published.name, data: published.workspace_data };
}

export async function listOwnedPublicRegexes(ownerId: ObjectId) {
	const regexes = await publicRegexes()
		.find<{ workspace_id: string; name: string }>(
			{ owner_id: ownerId, workspace_id: { $type: 'string' } },
			{ projection: { _id: 0, workspace_id: 1, name: 1 } }
		)
		.sort({ published_at: -1, _id: -1 })
		.toArray();

	return regexes.map(({ workspace_id, name }) => ({ id: workspace_id, name }));
}

export async function publishRegex(
	ownerId: ObjectId,
	workspaceId: string,
	regex: PublicRegex,
	workspaceData: string
) {
	const collection = publicRegexes();

	await collection.createIndex(
		{ owner_id: 1, workspace_id: 1 },
		{
			unique: true,
			partialFilterExpression: { owner_id: { $exists: true }, workspace_id: { $exists: true } }
		}
	);

	await mongo_client.withSession((session) =>
		session.withTransaction(async () => {
			const owner = await db
				.collection('user')
				.updateOne(
					{ _id: ownerId, 'regex.id': workspaceId },
					{ $currentDate: { updatedAt: true } },
					{ session }
				);
			if (owner.matchedCount === 0) error(404, 'Saved workspace not found');

			await collection.updateOne(
				{ owner_id: ownerId, workspace_id: workspaceId },
				{ $set: { ...regex, workspace_data: workspaceData, published_at: new Date() } },
				{ upsert: true, session }
			);
		})
	);
}

export async function removePublicRegexOwnership(
	ownerId: ObjectId,
	deletePublicRegexes: boolean,
	session: ClientSession
) {
	const filter = { owner_id: ownerId };
	if (deletePublicRegexes) {
		await publicRegexes().deleteMany(filter, { session });
		return;
	}

	await publicRegexes().updateMany(
		filter,
		{ $unset: { owner_id: '', workspace_id: '' } },
		{ session }
	);
}

export async function unpublishRegex(ownerId: ObjectId, workspaceId: string): Promise<boolean> {
	const result = await publicRegexes().deleteOne({ owner_id: ownerId, workspace_id: workspaceId });
	return result.deletedCount === 1;
}
