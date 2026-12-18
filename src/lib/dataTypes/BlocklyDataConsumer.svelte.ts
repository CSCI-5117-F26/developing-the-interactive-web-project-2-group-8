import { IData, IDataConsumer } from './IDataConsumer.svelte';
import * as Blockly from 'blockly';
import { toast } from 'svelte-sonner';

class BlocklyWorkspaceData extends IData {}

class _BlocklyDataConsumer extends IDataConsumer<BlocklyWorkspaceData, Blockly.WorkspaceSvg> {
	static DefaultData =
		'{"blocks":{"languageVersion":0,"blocks":[{"type":"regex_definition","id":"6msleImMeqG;_uDgbQNB","x":10,"y":10,"deletable":false,"movable":false,"inputs":{"flags":{"block":{"type":"flag_global","id":"1iL9T[`E[hzs8[U:XKzV","next":{"block":{"type":"flag_multiline","id":"?Pmmd.*=g%^kl1lf86A7"}}}}}}]}}';

	ClassName = 'Workspace';
	protected override itemType = 'regex' as const;

	index: number = 0;

	_data: BlocklyWorkspaceData[] = $state<BlocklyWorkspaceData[]>([]);
	constructor() {
		super();
	}

	override create(
		name: string = 'Workspace',
		data: string = _BlocklyDataConsumer.DefaultData,
		uuid?: string
	): BlocklyWorkspaceData {
		if (!this.UniqueNameChecker(name)) {
			name = `${name} (${this._data.length + 1})`;
		}
		var workspaceData = new BlocklyWorkspaceData(name, data, uuid);
		workspaceData.index = this._data.length;
		this._data.push(workspaceData);
		return workspaceData;
	}

<<<<<<< HEAD
	override export(uuid: string): void {
		try {
			const item = this.getDataByUUID(uuid);
			if (!item) throw new Error('Workspace tab not found.');

			const data =
				uuid === this.activeUUID && this._workspace ? this.serializeWorkspace() : item.data;
			const state = JSON.parse(data);
			if (state === null || typeof state !== 'object' || Array.isArray(state)) {
				throw new Error('Invalid Blockly workspace data.');
			}

			const name = item.name.trim().replace(/[<>:"/\\|?*\p{Cc}]+/gu, '-');
			const filename = Array.from(name).slice(0, 60).join('') || 'workspace';
			const link = document.createElement('a');
			link.download = `regextra-${filename}.json`;
			const formattedData = JSON.stringify(state, null, 2) + '\n';
			const url = URL.createObjectURL(new Blob([formattedData], { type: 'application/json' }));

			try {
				link.href = url;
				document.body.append(link);
				link.click();
			} finally {
				link.remove();
				window.setTimeout(() => URL.revokeObjectURL(url), 1000);
			}
		} catch (error) {
			console.error(error);
			toast.error('Could not export this workspace.');
		}
	}

	// Only called with an editor attached (see IDataConsumer.activate / saveActiveWorkspace).
	protected override serializeWorkspace(): string {
		return JSON.stringify(Blockly.serialization.workspaces.save(this._workspace!));
	}

	protected override restoreWorkspace(data: string): void {
		this._workspace!.clear();
		Blockly.serialization.workspaces.load(JSON.parse(data), this._workspace!);
	}

<<<<<<< HEAD
=======
	// Only called with an editor attached (see IDataConsumer.activate / saveActiveWorkspace).
	protected override serializeWorkspace(): string {
		return JSON.stringify(Blockly.serialization.workspaces.save(this._workspace!));
	}

	protected override restoreWorkspace(data: string): void {
		this._workspace!.clear();
		Blockly.serialization.workspaces.load(JSON.parse(data), this._workspace!);
	}

>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
=======
	override export(uuid: string): void {
		const item = this.getDataByUUID(uuid);
		if (!item) {
			toast.error('Could not find the workspace to export.');
			return;
		}

		try {
			if (uuid === this.activeUUID) this.saveActiveWorkspace();
			const json = JSON.stringify(JSON.parse(item.data), null, 2) + '\n';
			const name =
				item.name
					.trim()
					.replace(/[^\p{L}\p{M}\p{N} ._()-]/gu, '_')
					.slice(0, 120)
					.replace(/[ .]+$/, '') || 'Workspace';

			const link = document.createElement('a');
			const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
			try {
				link.href = url;
				link.download = `${name}.json`;
				document.body.append(link);
				link.click();
			} finally {
				link.remove();
				setTimeout(() => URL.revokeObjectURL(url), 1000);
			}
		} catch {
			toast.error('Could not export this workspace.');
		}
	}

>>>>>>> e85926b (finally finish theme polish)
	// override isDirty () {
	//   return this.getDataByUUID( this.activeUUID )?.data != this._workspace?.getValue()
	// }
}

const BlocklyDataConsumer = new _BlocklyDataConsumer();
export { BlocklyDataConsumer };
