import { toast } from 'svelte-sonner';

//Define ItemTypes for IDataConsumers and corresponding API routes.
export type ItemType = 'regex' | 'test_string' | 'pipeline';

const ITEM_ROUTES: Record<ItemType, string> = {
	regex: '/api/regex',
	test_string: '/api/test-string',
	pipeline: '/api/pipeline'
};

//Define custom error to send message.
class ApiError extends Error {
	constructor(
		public status: number,
		message: string
	) {
		super(message);
	}
}

export const isNotFound = (e: unknown) => e instanceof ApiError && e.status === 404;
const isUnauthorized = (e: unknown) => e instanceof ApiError && e.status === 401;

//Error handler on failure.
export async function apiRequest(method: string, url: string, body?: unknown): Promise<Response> {
	const res = await fetch(url, {
		method,
		headers: {
			Accept: 'application/json',
			...(body === undefined ? {} : { 'Content-Type': 'application/json' })
		},
		body: body === undefined ? undefined : JSON.stringify(body)
	});
	if (!res.ok) {
		const message = await res.json().then(
			(b) => b?.message,
			() => undefined
		);
		throw new ApiError(res.status, message ?? `Request failed (${res.status})`);
	}
	return res;
}

function reportError(action: string, e: unknown) {
	console.error(e);
	toast.error(e instanceof ApiError ? e.message : `Could not ${action}: server unreachable.`);
}

export class IData {
	// $state so UI reading item.name / item.data updates when they change (e.g. after rename).
	protected _name: string = $state('');
	protected _uuid: string;
	protected _data: string = $state('');

	// true while the server copy matches this one and any name/data change clears it.
	protected _savedOnServer = false;

	// this is purely for the tab bar :/
	index = -1;

	constructor(name: string, data: string, uuid?: string, saved?: boolean) {
		this._name = name;
		this._data = data;
		this._uuid = uuid || crypto.randomUUID();
		this._savedOnServer = saved || uuid != undefined;
	}

	get name(): string {
		return this._name;
	}
	get uuid(): string {
		return this._uuid;
	}
	get data(): string {
		return this._data;
	}

	set name(n: string) {
		this._name = n;
		this._savedOnServer = false;
	}
	set data(d: string) {
		this._data = d;
		this._savedOnServer = false;
	}

	get saved() {
		return this._savedOnServer;
	}

	markSaved() {
		this._savedOnServer = true;
	}

	//Body structure for /api/create.
	toJSON() {
		return { uuid: this._uuid, name: this._name, data: this._data };
	}
}

export class IDataConsumer<T extends IData, U = any> {
	ClassName: string = '';

	_data: T[] = $state([]);
	// $state so the tab bar can highlight the active tab.
	activeUUID: string = $state('');

	popupState = $state<{
		rename: boolean;
		delete: boolean;
		saveAs: boolean;
	}>({
		rename: false,
		delete: false,
		saveAs: false
	});
	popupTarget = $state<{ uuid: string; name: string; savedOnly?: boolean } | null>(null);

	static DefaultData: string = '';

	//Type of item represented by consumer.
	protected itemType?: ItemType;

	get type(): ItemType | undefined {
		return this.itemType;
	}

	protected _workspace: U | null = null;

	set workspace(v: U) {
		// TODO: There needs to be logic here for local saving
		this._workspace = v;
	}

	// Attach freshly mounted editor and load active tab into it (creating tab if none).
	// Active tab may have been set while detached, e.g. by open() from the library.
	initializeWorkspace(workspace: U): T {
		if (this.isEmpty()) {
			this.create();
		}

		const activeItem = this.getDataByUUID(this.activeUUID) ?? this._data[0];
		this.saveActiveWorkspace();

		this._workspace = workspace;
		this.activeUUID = activeItem.uuid;
		this.restoreWorkspace(activeItem.data);
		return activeItem;
	}

	// Copy the editor's contents into the active tab (no-op without an editor).
	saveActiveWorkspace(): void {
		const previousActiveItem = this.getDataByUUID(this.activeUUID);
		if (this._workspace && previousActiveItem && this.isDirty()) {
			this.writeData(previousActiveItem.uuid, { data: this.serializeWorkspace() });
		}
	}

	// Call before the editor is destroyed so unsaved edits survive.
	// Tabs then work data-only until initializeWorkspace() attaches the next editor.
	detachWorkspace(): void {
		this.saveActiveWorkspace();
		this._workspace = null;
	}

	protected serializeWorkspace(): string {
		throw new Error('Method not implemented.');
	}

	protected restoreWorkspace(data: string): void {
		throw new Error('Method not implemented.');
	}

	// Open a saved item from the server as a tab (same uuid, so later saves PATCH it) and activate it.
	async open(uuid: string): Promise<T | null> {
		if (this.getDataByUUID(uuid)) return this.activate(uuid);

		try {
			const res = await apiRequest('GET', this.itemUrl(uuid));
			const saved: { id: string; name?: string; data?: string } = await res.json();
			// undefined name/data fall back to the subclass's create() defaults.
			const item = this.create(saved.name, saved.data, saved.id);
			return this.activate(item.uuid);
		} catch (e) {
			reportError('open', e);
			return null;
		}
	}

	// create an instance of data on the client-side, override in new classes later on...
	create(name: string = '', data: string = IDataConsumer.DefaultData, uuid?: string): T {
		throw new Error('Method not implemented.');
	}

	// Switch tabs: store the editor's contents in the current tab, then show the new one.
	// Without an editor attached only the active tab changes; initializeWorkspace() shows it later.
	activate(uuid: string): T {
		const item = this.getDataByUUID(uuid);
		if (!item) {
			throw new Error(`No item with uuid ${uuid} found.`);
		}
		this.saveActiveWorkspace();
		this.activeUUID = uuid;
		if (this._workspace) this.restoreWorkspace(item.data);
		return item;
	}

	protected getDataByUUID(uuid: string) {
		return this._data.find((item) => item.uuid === uuid);
	}

	// write data to the client
	protected writeData(uuid: string, data: Partial<IData>) {
		const i = this._data.indexOf(this.getDataByUUID(uuid)!);
		if (i == -1) {
			return false;
		}
		if (data.data !== undefined) this._data[i].data = data.data;
		if (data.name) this._data[i].name = data.name;

		return true;
	}

	protected itemUrl(uuid: string) {
		if (!this.itemType) throw new Error(`${this.ClassName} consumer has no itemType set.`);
		return `${ITEM_ROUTES[this.itemType]}/${uuid}`;
	}

	// Open the rename popup for a tab; the popup calls saveRename().
	rename(uuid: string): void {
		this.openPopup('rename', uuid);
	}

	// My Library can rename a saved workspace without opening an editor tab.
	renameSavedItem(uuid: string, name: string): void {
		this.openSavedItemPopup('rename', uuid, name);
	}

	private openSavedItemPopup(popup: 'rename' | 'delete', uuid: string, name: string): void {
		this.closeAllPopups();
		this.popupTarget = { uuid, name, savedOnly: true };
		this.popupState[popup] = true;
	}

	// Rename the popup's target locally, and on the server if it exists there and we're logged in.
	async saveRename(name: string): Promise<boolean> {
		const target = this.popupTarget;
		if (!target) return false;
		const item = this.getDataByUUID(target.uuid);
		if (!item && !target.savedOnly) return false;

		const trimmedName = name.trim().slice(0, 120);
		if (!trimmedName) {
			throw new Error('A tab name cannot be empty.');
		}
		this.closeAllPopups();
		const currentName = target.savedOnly ? target.name : item?.name;
		if (trimmedName === currentName) return false;

		// The PATCH only carries the name, so the item is only in sync afterwards if it was before.
		let patched = true;
		try {
			await apiRequest('PATCH', this.itemUrl(target.uuid), { name: trimmedName });
		} catch (e) {
			patched = false;
			// 404 => never saved, 401 => not logged in, so only rename locally.
			if (target.savedOnly || (!isNotFound(e) && !isUnauthorized(e))) {
				reportError('rename', e);
				return false;
			}
		}

		if (item) {
			const wasSaved = item.saved;
			item.name = trimmedName;
			if (patched && wasSaved) item.markSaved();
			this._data = [...this._data];
		}
		return true;
	}

	// Show one popup (rename / saveAs / delete) targeting a tab.
	protected openPopup(popup: keyof typeof this.popupState, uuid: string): void {
		const item = this.getDataByUUID(uuid);
		if (!item) {
			throw new Error(`No item with uuid ${uuid} found.`);
		}

		this.closeAllPopups();
		this.popupTarget = { uuid: item.uuid, name: item.name };
		this.popupState[popup] = true;
	}

	// Resolve popup target tab and close the popup. Call before await.
	// Closing dialog also clears popupTarget.
	protected takePopupTarget(): T | undefined {
		const item = this.popupTarget ? this.getDataByUUID(this.popupTarget.uuid) : undefined;
		this.closeAllPopups();
		return item;
	}

	closeAllPopups(): void {
		for (const key of Object.keys(this.popupState) as (keyof typeof this.popupState)[]) {
			this.popupState[key] = false;
		}
		this.popupTarget = null;
	}

	// Close tab. If it was being viewed, switch to tab before (or after if first.
	//  _data order is the on-screen order, since the tab bar reorders _data directly.
	close(uuid: string) {
		const index = this._data.findIndex((item) => item.uuid === uuid);
		if (index === -1) return;

		this._data = this._data.filter((item) => item.uuid !== uuid);
		if (uuid !== this.activeUUID) return;

		// Clear first so activate() doesn't write the editor's contents into the closed tab.
		this.activeUUID = '';
		const next = this._data[index - 1] ?? this._data[index];
		if (next) {
			this.activate(next.uuid);
		} else if (this._workspace) {
			// Last tab closed: give the open editor a fresh tab (initializeWorkspace does this on mount).
			this.activate(this.create().uuid);
		}
	}

	// Save onto the server: update the saved item, or create it on first save (in folderId, root by default).
	async save(uuid: string, folderId: string | null = null): Promise<boolean> {
		const item = this.getDataByUUID(uuid);
		if (!item) return false;
		if (uuid === this.activeUUID) this.saveActiveWorkspace();

		try {
			try {
				await apiRequest('PATCH', this.itemUrl(uuid), { name: item.name, data: item.data });
			} catch (e) {
				// `saved` can be false just because of local edits, so a 404 (not the flag) decides POST.
				if (!isNotFound(e)) throw e;
				await apiRequest('POST', '/api/create', {
					type: this.itemType,
					folder_id: folderId,
					...item.toJSON()
				});
			}
		} catch (e) {
			reportError('save', e);
			return false;
		}
		item.markSaved();
		toast.success(`Saved "${item.name}"`);
		return true;
	}

	// Save a copy onto the server under a new id and name, open it in a new tab, and switch to it
	// if the source was active. saveAs() opens SaveAsPopup, which calls confirmSaveAs().
	saveAs(uuid: string): void {
		this.openPopup('saveAs', uuid);
	}

	suggestedSaveAsName(): string {
		return `${this.popupTarget?.name ?? ''} (copy)`;
	}

	// Called by SaveAsPopup with the chosen name and library folder.
	async confirmSaveAs(name: string, folderId: string | null = null): Promise<T | null> {
		const item = this.takePopupTarget();
		const newName = name.trim().slice(0, 120);
		if (!item || !newName) return null;
		if (item.uuid === this.activeUUID) this.saveActiveWorkspace();
		const uuid = item.uuid;

		const copy = this.create(newName, item.data);
		try {
			await apiRequest('POST', '/api/create', {
				type: this.itemType,
				folder_id: folderId,
				...copy.toJSON()
			});
		} catch (e) {
			this.close(copy.uuid);
			reportError('save a copy', e);
			return null;
		}
		copy.markSaved();
		if (uuid === this.activeUUID) this.activate(copy.uuid);
		toast.success(`Saved copy "${copy.name}"`);
		return copy;
	}

	export(uuid: string) {}

	// Delete the file from the server (if it exists there) and close its tab.
	// delete() opens DeletePopup, which calls confirmDelete().
	delete(uuid: string): void {
		this.openPopup('delete', uuid);
	}

	deleteSavedItem(uuid: string, name: string): void {
		this.openSavedItemPopup('delete', uuid, name);
	}

	// Called by DeletePopup once the user confirms.
	async confirmDelete(): Promise<boolean> {
		const target = this.popupTarget;
		this.closeAllPopups();
		if (!target || (!target.savedOnly && !this.getDataByUUID(target.uuid))) return false;

		try {
			await apiRequest('DELETE', this.itemUrl(target.uuid));
		} catch (e) {
			if (!isNotFound(e)) {
				reportError('delete', e);
				return false;
			}
		}
		this.close(target.uuid);
		toast.success(`Deleted "${target.name}"`);
		return true;
	}

	isEmpty() {
		return this._data.length == 0;
	}

	isDirty(): boolean {
		return true;
	}

	UniqueNameChecker(name: string): boolean {
		return !this._data.some((item) => item.name === name);
	}
}
