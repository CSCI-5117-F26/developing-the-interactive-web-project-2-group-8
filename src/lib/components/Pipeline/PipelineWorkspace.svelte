<script lang="ts">
	import { tick, type ComponentProps } from 'svelte';
	import { invalidate } from '$app/navigation';
	import { DragDropProvider, PointerSensor } from '@dnd-kit/svelte';
	import { move } from '@dnd-kit/helpers';
	import { FolderOpen, Plus, Save, SavePen, SquarePen, Trash, X } from '@lucide/svelte';
	import AuthGate from '#lib/components/Login/AuthGate.svelte';
	import DynamicTabBar from '#lib/components/DynamicTabBar/DynamicTabBar.svelte';
	import LibraryPopup from '#lib/components/Library/LibraryPopup.svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Group, Item, Label } from '#lib/components/ui/context-menu/index.ts';
	import { Separator } from '#lib/components/ui/separator/index.ts';
	import type { IData } from '#lib/dataTypes/IDataConsumer.svelte.ts';
	import { PipelineDataConsumer } from '#lib/dataTypes/PipelineDataConsumer.svelte.ts';
	import type { RegexResolver } from '#lib/dataTypes/RegexResolver.svelte.ts';
	import { DEFAULT_TARGET, type PipelineStep, type StepMode } from '#lib/pipeline.ts';
	import { createFolder, type FolderSummary, type LibraryItem } from '#lib/libraryFolders.ts';
	import ModePicker from './ModePicker.svelte';
	import PipelineStepCard from './PipelineStepCard.svelte';

	type SavedLibrary = { files: LibraryItem[]; folders: FolderSummary[] };
	type PipelineWorkspaceProps = {
		regexes: RegexResolver;
		savedRegexes: SavedLibrary;
		savedPipelines: SavedLibrary;
		selectedId: string | null;
	};
	let {
		regexes,
		savedRegexes,
		savedPipelines,
		selectedId = $bindable()
	}: PipelineWorkspaceProps = $props();

	const id = $props.id();
	const consumer = () => PipelineDataConsumer;
	let pipeline = $derived(PipelineDataConsumer.active);
	let steps = $derived(pipeline?.steps ?? []);

	let gate = $state<AuthGate>();
	let tabBar: HTMLDivElement;
	let chain: HTMLElement;
	let addButton = $state<HTMLElement | null>(null);
	// Not reactive...
	const stepElements: Record<string, HTMLElement> = {};

	export function getStepElement(stepId: string): HTMLElement | undefined {
		return stepElements[stepId];
	}

	export function getChainElement(): HTMLElement {
		return chain;
	}

	function registerStep(stepId: string) {
		return (element: HTMLElement) => {
			stepElements[stepId] = element;
			return () => {
				if (stepElements[stepId] === element) delete stepElements[stepId];
			};
		};
	}

	// Save functionality calling pipeline consumer.
	let saving = $state(false);
	let loadOpen = $state(false);
	let opening = false;

	async function save(uuid: string) {
		if (saving) return;
		saving = true;
		try {
			await consumer().save(uuid);
		} finally {
			saving = false;
		}
	}

	// Names and items may have changed since the page loaded.
	const refreshLibrary = () => invalidate('app:pipeline-library');

	// Errors propagate to Library, which shows them under the folder name.
	async function addFolder(type: 'regex' | 'pipeline', name: string, parentId: string | null) {
		await createFolder(type, name, parentId);
		await refreshLibrary();
	}

	function openLoadPopup() {
		loadOpen = true;
		void refreshLibrary();
	}

	async function loadPipeline(pipelineId: string) {
		if (opening) return;
		opening = true;
		try {
			// open() reports own errors, so just keep the popup open if it failed.
			if (await consumer().open(pipelineId)) {
				loadOpen = false;
				await tick();
				tabBar?.querySelector('[data-draggable-tab][aria-current="page"]')?.scrollIntoView({
					block: 'nearest',
					inline: 'nearest'
				});
			}
		} finally {
			opening = false;
		}
	}

	// ADDING REGEX FUNCTIONS
	let addOpen = $state(false);
	let addRegexId = $state<string | null>(null);
	let addMode = $state<StepMode>('substitution');

	function openAddPopup() {
		addRegexId = null;
		addOpen = true;
		void refreshLibrary();
	}

	function addStep() {
		if (!pipeline || !addRegexId) return;
		const step: PipelineStep = {
			// Need unique ID for each step even if regexes are same so that reuse can occur.
			id: crypto.randomUUID(),
			regexId: addRegexId,
			mode: addMode,
			target: DEFAULT_TARGET[addMode]
		};
		pipeline.setSteps([...steps, step]);
		selectedId = step.id;
		addOpen = false;
		void tick().then(() => stepElements[step.id]?.scrollIntoView({ block: 'nearest' }));
	}

	// REORDER AND REMOVE
	type DragHandlers = ComponentProps<typeof DragDropProvider>;
	const sensors = [PointerSensor];
	let snapshot: PipelineStep[] = [];

	const onDragStart: DragHandlers['onDragStart'] = (event) => {
		snapshot = steps;
		selectedId = String(event.operation.source?.id ?? selectedId);
	};

	const onDragOver: DragHandlers['onDragOver'] = (event) => {
		pipeline?.setSteps(move(steps, event));
	};

	const onDragEnd: DragHandlers['onDragEnd'] = (event) => {
		if (event.canceled) pipeline?.setSteps(snapshot);
	};

	async function moveStep(index: number, offset: -1 | 1) {
		const target = index + offset;
		if (!pipeline || target < 0 || target >= steps.length) return;
		const reordered = [...steps];
		const [step] = reordered.splice(index, 1);
		reordered.splice(target, 0, step);
		pipeline.setSteps(reordered);

		// Moving the element in the page can drop its focus.
		await tick();
		stepElements[step.id]?.focus();
		stepElements[step.id]?.scrollIntoView({ block: 'nearest' });
	}

	async function removeStep(index: number) {
		if (!pipeline) return;
		const removed = steps[index];
		const remaining = steps.filter((step) => step.id !== removed.id);
		pipeline.setSteps(remaining);
		if (selectedId === removed.id) selectedId = null;

		await tick();
		const next = remaining[index] ?? remaining[index - 1];
		(next ? stepElements[next.id] : addButton)?.focus();
	}
</script>

<AuthGate bind:this={gate} />

<LibraryPopup
	bind:open={loadOpen}
	title="Load a pipeline"
	files={savedPipelines.files}
	folders={savedPipelines.folders}
	oncreatefolder={(name, parentId) => addFolder('pipeline', name, parentId)}
	emptyMessage="No saved pipelines yet. Save one and it will show up here."
	onopen={loadPipeline}
/>

<LibraryPopup
	bind:open={addOpen}
	title="Add a regex"
	files={savedRegexes.files}
	folders={savedRegexes.folders}
	oncreatefolder={(name, parentId) => addFolder('regex', name, parentId)}
	selected_id={addRegexId}
	emptyMessage="No saved regexes yet. Save one from the Match page and it will show up here."
	onopen={(regexId) => (addRegexId = regexId)}
>
	{#snippet options()}
		<ModePicker mode={addMode} onchange={(mode) => (addMode = mode)} />
	{/snippet}
	{#snippet actions()}
		<Button variant="secondary" disabled={!addRegexId} onclick={addStep}>Add</Button>
	{/snippet}
</LibraryPopup>

{#snippet ContextMenuItems({ item }: { item: IData })}
	<Group>
		<Label>{item.name}</Label>
		<Separator />
		<Item onclick={() => consumer().rename(item.uuid)}><SquarePen />Rename</Item>
		<Item onclick={() => consumer().close(item.uuid)}><X />Close</Item>
	</Group>
	<Separator />
	<Group>
		<Item onSelect={() => gate?.run(() => save(item.uuid))}><Save />Save</Item>
		<Item onSelect={() => gate?.run(() => consumer().saveAs(item.uuid))}><SavePen />Save As</Item>
		<Separator />
		<Item onSelect={() => gate?.run(() => consumer().delete(item.uuid))} variant="destructive">
			<Trash />Delete
		</Item>
	</Group>
{/snippet}

<div class="flex h-full min-h-0 min-w-0 flex-col p-3">
	<div bind:this={tabBar}>
		<DynamicTabBar {consumer} {ContextMenuItems} />
	</div>
	<Separator class="my-1" />

	{#if pipeline}
		{@const { uuid, name } = pipeline}
		<div class="flex flex-wrap items-center gap-x-4 gap-y-2 py-2">
			<div class="flex min-w-0 flex-1 items-center gap-1 max-md:basis-full">
				<h1 class="truncate text-base font-semibold" title={name}>{name}</h1>
				<Button
					variant="ghost"
					size="icon"
					class="max-md:size-11"
					aria-label="Rename pipeline"
					title="Rename pipeline"
					onclick={() => consumer().rename(uuid)}
				>
					<SquarePen />
				</Button>
			</div>
			<div class="flex items-center gap-1">
				<Button
					variant="ghost"
					size="icon"
					class="max-md:size-11"
					aria-label="Save pipeline"
					title="Save pipeline"
					disabled={saving}
					onclick={() => gate?.run(() => save(uuid))}
				>
					<Save />
				</Button>
				<Button
					variant="ghost"
					size="icon"
					class="text-destructive hover:text-destructive max-md:size-11"
					aria-label="Delete pipeline"
					title="Delete pipeline"
					onclick={() => gate?.run(() => consumer().delete(uuid))}
				>
					<X />
				</Button>
				<Button variant="outline" class="max-md:min-h-11" onclick={openLoadPopup}
					><FolderOpen />Load</Button
				>
			</div>
		</div>
	{/if}

	<div bind:this={chain} class="min-h-0 flex-1 overflow-y-auto px-1 py-2">
		<p id="{id}-keys" class="sr-only">
			Press Enter to select. Once selected, press the up and down arrow keys to move it. Press
			Delete to remove it.
		</p>
		<DragDropProvider {sensors} {onDragStart} {onDragOver} {onDragEnd}>
			<ol class="flex max-w-md flex-col gap-5" aria-label="Pipeline steps">
				{#each steps as step, index (step.id)}
					<PipelineStepCard
						{step}
						{index}
						regex={regexes.get(step.regexId)}
						selected={step.id === selectedId}
						describedby="{id}-keys"
						register={registerStep(step.id)}
						onselect={() => (selectedId = step.id)}
						onmove={(offset) => moveStep(index, offset)}
						onremove={() => removeStep(index)}
					/>
				{/each}
			</ol>
		</DragDropProvider>
		<Button
			bind:ref={addButton}
			variant="outline"
			class={['max-md:min-h-11', steps.length && 'mt-5']}
			disabled={!pipeline}
			onclick={openAddPopup}
		>
			<Plus />Add Regex
		</Button>
	</div>
</div>
