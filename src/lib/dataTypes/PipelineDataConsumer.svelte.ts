import { parsePipeline, serializePipeline, type PipelineStep } from '#lib/pipeline.ts';
import { IData, IDataConsumer } from './IDataConsumer.svelte';

class PipelineData extends IData {
	// Whether the server has this pipeline. Unlike `saved`, local edits don't clear.
	persisted = $state(false);
	steps: PipelineStep[] = $derived(parsePipeline(this.data));

	constructor(name: string, data: string, uuid?: string) {
		super(name, data, uuid);
		this.persisted = this.saved;
	}

	override markSaved() {
		super.markSaved();
		this.persisted = true;
	}

	setSteps(steps: PipelineStep[]) {
		this.data = serializePipeline(steps);
	}
}

// Edits write straight to active tab data => no editor to copy from.
// Workspace just marker for "pipeline page being open".
class _PipelineDataConsumer extends IDataConsumer<PipelineData, true> {
	static DefaultData = serializePipeline([]);

	ClassName = 'Pipeline';
	protected override itemType = 'pipeline' as const;

	_data: PipelineData[] = $state<PipelineData[]>([]);

	get active(): PipelineData | undefined {
		return this.getDataByUUID(this.activeUUID);
	}

	protected override serializeWorkspace(): string {
		return this.active?.data ?? _PipelineDataConsumer.DefaultData;
	}

	protected override restoreWorkspace(): void {}

	override isDirty() {
		return false;
	}

	override create(
		name: string = 'Pipeline',
		data: string = _PipelineDataConsumer.DefaultData,
		uuid?: string
	): PipelineData {
		// Saved pipelines keep name since next save would write changed one back.
		if (uuid === undefined) {
			const baseName = name;
			for (let n = 2; !this.UniqueNameChecker(name); n++) name = `${baseName} (${n})`;
		}
		const pipeline = new PipelineData(name, data, uuid);
		pipeline.index = this._data.length;
		this._data.push(pipeline);
		return pipeline;
	}

	// First save asks for name in SaveAsPopup -> later ones update saved pipeline.
	override async save(uuid: string): Promise<boolean> {
		if (this.getDataByUUID(uuid)?.persisted === false) {
			this.saveAs(uuid);
			return false;
		}
		return super.save(uuid);
	}

	override suggestedSaveAsName(): string {
		const item = this.popupTarget ? this.getDataByUUID(this.popupTarget.uuid) : undefined;
		return item && !item.persisted ? item.name : super.suggestedSaveAsName();
	}

	override async confirmSaveAs(
		name: string,
		folderId: string | null = null
	): Promise<PipelineData | null> {
		const item = this.popupTarget ? this.getDataByUUID(this.popupTarget.uuid) : undefined;
		if (!item || item.persisted) return super.confirmSaveAs(name, folderId);

		// Never saved => save pipeline itself instead of copy.
		const newName = name.trim().slice(0, 120);
		this.closeAllPopups();
		if (!newName) return null;
		item.name = newName;
		return (await super.save(item.uuid, folderId)) ? item : null;
	}
}

const PipelineDataConsumer = new _PipelineDataConsumer();
export { PipelineDataConsumer, type PipelineData };
