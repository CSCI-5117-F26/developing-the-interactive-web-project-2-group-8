import type { ObjectId } from 'mongodb';
import { db } from '#lib/mongo.server.ts';

type PublicRegex = {
	name: string;
	pattern: string;
	flags: string;
};

type PublishedRegex = PublicRegex & {
	owner_id?: ObjectId;
	workspace_id?: string;
	published_at?: Date;
};

const publicRegexes = () => db.collection<PublishedRegex>('public_regexes');

export async function listPublicRegexes(limit: number) {
	const regexes = await publicRegexes()
		.find({}, { projection: { _id: 1, name: 1, pattern: 1, flags: 1 } })
		.sort({ published_at: -1, _id: -1 })
		.limit(limit)
		.toArray();

	return regexes.map(({ _id, name, pattern, flags }) => ({
		id: _id.toHexString(),
		name,
		pattern,
		flags
	}));
}

export async function publishRegex(ownerId: ObjectId, workspaceId: string, regex: PublicRegex) {
	const collection = publicRegexes();

	await collection.createIndex(
		{ owner_id: 1, workspace_id: 1 },
		{
			unique: true,
			partialFilterExpression: { owner_id: { $exists: true }, workspace_id: { $exists: true } }
		}
	);

	await collection.updateOne(
		{ owner_id: ownerId, workspace_id: workspaceId },
		{ $set: { ...regex, published_at: new Date() } },
		{ upsert: true }
	);
}
