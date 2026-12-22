import { error, type RequestHandler } from '@sveltejs/kit';
import { ObjectId } from 'mongodb';
import { db } from '#lib/mongo.server.ts';
import { MAX_LENGTH, readJsonBody, requireId, requireText } from '#lib/validation.server.ts';

//All supported nested user document types.
export const ITEM_FIELDS = {
	regex: 'regex',
	test_string: 'test_strings',
	pipeline: 'pipelines'
} as const;

// Export type definitions for reuse in Data consumers.
export type ItemType = keyof typeof ITEM_FIELDS;
export type ItemField = (typeof ITEM_FIELDS)[ItemType];

//Folders live in their own array per item type. Items point at one with folder_id.
export const FOLDER_FIELDS = {
	regex: 'regex_folders',
	test_string: 'test_string_folders',
	pipeline: 'pipeline_folders'
} as const satisfies Record<ItemType, string>;

export type FolderField = (typeof FOLDER_FIELDS)[ItemType];

export type Folder = {
	id: string;
	name: string;
	parent_id: string | null;
	created_at: Date;
};

//Max folder name length (matches the item name limit used by the popups).
export const MAX_FOLDER_NAME_LENGTH = 120;

//Commonly saved data in MongoDB.
//Timestamps are set server-side (BSON Dates, but ISO strings once JSON-serialized).
//Optional because items saved before they were added don't have them.
export type SavedItem = {
	id: string;
	name: string;
	data: string;
	folder_id?: string | null;
	created_at?: Date;
	updated_at?: Date;
};

export type NewItem = Pick<SavedItem, 'id' | 'name' | 'data' | 'folder_id'>;

//Definition of TS type for user document. PLEASE STOP COMPLAINING.
type UserDoc = { _id: ObjectId } & Partial<Record<ItemField, SavedItem[]>> &
	Partial<Record<FolderField, Folder[]>>;

//Cap size of blockly field. I beg. Please don't hit 16MB.
export const MAX_DATA_LENGTH = 200_000;

const users = () => db.collection<UserDoc>('user');

//Define function to validate ItemType
export function requireItemType(value: unknown): ItemType {
	if (typeof value !== 'string' || !Object.hasOwn(ITEM_FIELDS, value)) {
		error(400, `type must be one of: ${Object.keys(ITEM_FIELDS).join(', ')}`);
	}
	return value as ItemType;
}

//Validates presence of data, keeping whitespace.
export function requireData(value: unknown, field = 'data'): string {
	if (typeof value !== 'string') error(400, `${field} must be a string`);
	if (value.length > MAX_DATA_LENGTH) {
		error(400, `${field} must be at most ${MAX_DATA_LENGTH} characters`);
	}
	return value;
}

//Check if we have the logged-in user id as ObjectId.
export function requireUserId(locals: App.Locals): ObjectId {
	if (!locals.user) error(401, 'You must be logged in');
	if (!ObjectId.isValid(locals.user.id)) error(400, 'Invalid user id');
	return new ObjectId(locals.user.id);
}

//Actual create function. Takes type and saves it to proper collection of nested documents.
export async function createItem(userId: ObjectId, type: ItemType, newItem: NewItem) {
	const field = ITEM_FIELDS[type];
	const folderId = newItem.folder_id ?? null;
	await requireFolder(userId, type, folderId);
	const now = new Date();
	const item: SavedItem = { ...newItem, folder_id: folderId, created_at: now, updated_at: now };
	const result = await users().updateOne({ _id: userId, [`${field}.id`]: { $ne: item.id } }, {
		$push: { [field]: item }
	} as never);
	if (result.matchedCount === 0) {
		const userExists = await users().countDocuments({ _id: userId }, { limit: 1 });
		if (!userExists) error(404, 'User not found');
		error(409, `An item with id ${item.id} already exists`);
	}
	return item;
}

export type ItemSummary = {
	id: string;
	name: string;
	updated_at: Date | null;
	folder_id: string | null;
};

export type FolderSummary = { id: string; name: string; parent_id: string | null };

//Lists a user's items of one type, most recently updated first. Skips data (can be large).
export async function listItems(userId: ObjectId, type: ItemType): Promise<ItemSummary[]> {
	const field = ITEM_FIELDS[type];
	const doc = await users().findOne(
		{ _id: userId },
		{
			projection: {
				[`${field}.id`]: 1,
				[`${field}.name`]: 1,
				[`${field}.updated_at`]: 1,
				[`${field}.folder_id`]: 1
			}
		}
	);
	return (doc?.[field] ?? [])
		.map(({ id, name, updated_at, folder_id }) => ({
			id,
			name: name ?? 'Untitled',
			updated_at: updated_at ?? null,
			folder_id: folder_id ?? null
		}))
		.sort((a, b) => (b.updated_at?.getTime() ?? 0) - (a.updated_at?.getTime() ?? 0));
}

//Lists user folders of one type, alphabetically.
export async function listFolders(userId: ObjectId, type: ItemType): Promise<FolderSummary[]> {
	const field = FOLDER_FIELDS[type];
	const doc = await users().findOne({ _id: userId }, { projection: { [field]: 1 } });
	return (doc?.[field] ?? [])
		.map(({ id, name, parent_id }) => ({ id, name, parent_id: parent_id ?? null }))
		.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
}

//Folders and items of one type together.
export async function listLibrary(userId: ObjectId, type: ItemType) {
	const [files, folders] = await Promise.all([listItems(userId, type), listFolders(userId, type)]);
	return { files, folders };
}

export function findChildFolders(folderId: string, folders: Folder[]): Set<string> {
	const child_set = new Set([folderId]);

	let new_folder = true;

	while (new_folder) {
		new_folder = false;
		for (const folder of folders) {
			if (folder.parent_id && child_set.has(folder.parent_id) && !child_set.has(folder.id)) {
				new_folder = true;
				child_set.add(folder.id);
			}
		}
	}
	return child_set;
}

export async function deleteFolder(userId: ObjectId, type: ItemType, folderId: string) {
	const field = ITEM_FIELDS[type];
	await requireFolder(userId, type, folderId);

	const folder_db = FOLDER_FIELDS[type];

	const response = await users().findOne({ _id: userId }, { projection: { [folder_db]: 1 } });

	const folders: { id: string; name: string; parent_id: string | null; created_at: Date }[] =
		response?.[folder_db] ?? [];

	const id_delete_set = findChildFolders(folderId, folders);

	const ids = [...id_delete_set];

	const result = await users().updateOne({ _id: userId }, {
		$pull: {
			[field]: { folder_id: { $in: ids } },
			[folder_db]: { id: { $in: ids } }
		}
	} as never);

	if (result.matchedCount === 0) error(404, 'Folder not found');
}

export async function renameFolder(
	userId: ObjectId,
	type: ItemType,
	folderId: string,
	name: string,
	parentId: string | null
): Promise<{ rename: string }> {
	// console.log("renaming")
	const field = FOLDER_FIELDS[type];
	const name_field = `${field}.$[item].name`;
	await requireFolder(userId, type, folderId);

	const rename = requireText(name, 'name', MAX_LENGTH);
	const result = await users().updateOne(
		{
			_id: userId,
			[field]: {
				$not: {
					$elemMatch: {
						parent_id: parentId,
						name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' }
					}
				}
			}
		},
		{ $set: { [name_field]: rename } },
		{ arrayFilters: [{ 'item.id': folderId }] }
	);
	if (result.matchedCount === 0) error(409, `A folder named "${rename}" already exists here`);

	return { rename: rename };
}

//404s unless folderId is null (root) or one of the user folders of this type.
async function requireFolder(userId: ObjectId, type: ItemType, folderId: string | null) {
	if (folderId === null) return;
	const exists = await users().countDocuments(
		{ _id: userId, [`${FOLDER_FIELDS[type]}.id`]: folderId },
		{ limit: 1 }
	);
	if (!exists) error(404, 'Folder not found');
}

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

//Creates a folder inside parentId, unique names per level, ignoring case.
export async function createFolder(
	userId: ObjectId,
	type: ItemType,
	name: string,
	parentId: string | null
): Promise<Folder> {
	const field = FOLDER_FIELDS[type];
	await requireFolder(userId, type, parentId);

	const folder: Folder = {
		id: crypto.randomUUID(),
		name,
		parent_id: parentId,
		created_at: new Date()
	};
	// Rejects same-named sibling in the same write, so two requests can't race.
	const result = await users().updateOne(
		{
			_id: userId,
			[field]: {
				$not: {
					$elemMatch: {
						parent_id: parentId,
						name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' }
					}
				}
			}
		},
		{ $push: { [field]: folder } } as never
	);
	if (result.matchedCount === 0) error(409, `A folder named "${name}" already exists here`);
	return folder;
}

export async function getItem(userId: ObjectId, type: ItemType, id: string): Promise<SavedItem> {
	const field = ITEM_FIELDS[type];
	const doc = await users().findOne(
		{ _id: userId, [`${field}.id`]: id },
		{ projection: { [`${field}.$`]: 1 } }
	);
	const item = doc?.[field]?.[0];
	if (!item) error(404, 'Item not found');
	return item;
}

//GET / PATCH / DELETE handlers for one item in the given user-document array.
export function itemHandlers(type: ItemType): Record<'GET' | 'PATCH' | 'DELETE', RequestHandler> {
	const field = ITEM_FIELDS[type];

	return {
		GET: async ({ params, locals }) => {
			const userId = requireUserId(locals);
			const id = requireId(params.id);

			return Response.json(await getItem(userId, type, id));
		},

		PATCH: async ({ params, locals, request }) => {
			const userId = requireUserId(locals);
			const id = requireId(params.id);
			const body = await readJsonBody(request);

			const set: Record<string, string | Date> = {};
			if (body.name !== undefined)
				set[`${field}.$.name`] = requireText(body.name, 'name', MAX_LENGTH);
			if (body.data !== undefined) set[`${field}.$.data`] = requireData(body.data);
			if (Object.keys(set).length === 0) error(400, 'Provide name and/or data to update');
			set[`${field}.$.updated_at`] = new Date();

			const doc = await users().findOneAndUpdate(
				{ _id: userId, [`${field}.id`]: id },
				{ $set: set },
				// Positional `.$` projection is disallowed with returnDocument 'after'; $elemMatch isn't.
				{ returnDocument: 'after', projection: { [field]: { $elemMatch: { id } } } }
			);
			const item = doc?.[field]?.[0];
			if (!item) error(404, 'Item not found');

			return Response.json(item);
		},

		DELETE: async ({ params, locals }) => {
			const userId = requireUserId(locals);
			const id = requireId(params.id);

			const result = await users().updateOne({ _id: userId, [`${field}.id`]: id }, {
				$pull: { [field]: { id } }
			} as never);
			if (result.matchedCount === 0) error(404, 'Item not found');

			return new Response(null, { status: 204 });
		}
	};
}
