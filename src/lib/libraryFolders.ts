import { apiRequest, type ItemType } from '#lib/dataTypes/IDataConsumer.svelte.ts';

// Client-side shapes of the library listing.
export type FolderSummary = { id: string; name: string; parent_id: string | null };
export type LibraryItem = {
	id: string;
	name: string;
	updated_at: Date | null;
	folder_id?: string | null;
};

export const MAX_FOLDER_NAME_LENGTH = 120;

// Throws with the server message so callers can show it inline.
export async function createFolder(
	type: ItemType,
	name: string,
	parentId: string | null
): Promise<FolderSummary> {
	const res = await apiRequest('POST', '/api/folder', { type, name, parent_id: parentId });
	const { id, name: savedName, parent_id } = await res.json();
	return { id, name: savedName, parent_id };
}

// For views that aren't fed by a page load .
export async function fetchLibrary(
	type: ItemType
): Promise<{ files: LibraryItem[]; folders: FolderSummary[] }> {
	const res = await apiRequest('GET', `/api/library/${type}`);
	const body: {
		files: (Omit<LibraryItem, 'updated_at'> & { updated_at: string | null })[];
		folders: FolderSummary[];
	} = await res.json();
	return {
		// Dates arrive as ISO strings over JSON.
		files: body.files.map((file) => ({
			...file,
			updated_at: file.updated_at ? new Date(file.updated_at) : null
		})),
		folders: body.folders
	};
}

export async function deleteFolder(type: ItemType, folderId: string) {
	await apiRequest('DELETE', '/api/folder', { type, folderId });
}

export async function renameFolder(
	type: ItemType,
	folderId: string,
	name: string,
	parentId: string
) {
	const res = await apiRequest('PATCH', '/api/folder', { type, folderId, name, parentId });

	const ret = await res.json();
	return ret;
}
