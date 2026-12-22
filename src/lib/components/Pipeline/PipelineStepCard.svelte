<script lang="ts">
	import { getContext } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { PointerSensor } from '@dnd-kit/svelte';
	import { createSortable } from '@dnd-kit/svelte/sortable';
	import { Funnel, Replace, TriangleAlert, X } from '@lucide/svelte';
	import { modeStyle, type PipelineStep, type ResolvedRegex } from '#lib/pipeline.ts';
	import { themeContext, type ActiveTheme } from '#lib/themes.ts';

	type PipelineStepCardProps = {
		step: PipelineStep;
		index: number;
		regex: ResolvedRegex;
		selected: boolean;
		// id of the element describing the keyboard controls.
		describedby: string;
		register: Attachment<HTMLElement>;
		onselect: () => void;
		onmove: (offset: -1 | 1) => void;
		onremove: () => void;
	};
	let {
		step,
		index,
		regex,
		selected,
		describedby,
		register,
		onselect,
		onmove,
		onremove
	}: PipelineStepCardProps = $props();

	const readTheme = getContext<(() => ActiveTheme) | undefined>(themeContext);
	let Icon = $derived(step.mode === 'substitution' ? Replace : Funnel);
	let name = $derived(
		regex.status === 'loading' ? 'Loading...' : (regex.name ?? 'Unavailable regex')
	);

	const sortable = createSortable({
		get id() {
			return step.id;
		},
		get index() {
			return index;
		},
		// Set here AND on provider => cards existing when page opens set up
		// before the provider sensors keeping the default keyboard dragging.
		sensors: [PointerSensor]
	});

	let button: HTMLButtonElement;

	// Dragging drops card focus, so return it for arrow keys once settled.
	let wasDragged = false;
	$effect(() => {
		if (sortable.isDragSource) {
			wasDragged = true;
		} else if (wasDragged) {
			wasDragged = false;
			if (document.activeElement === document.body) button.focus({ preventScroll: true });
		}
	});

	function handleKeydown(event: KeyboardEvent) {
		// Leave the order alone until a mouse or touch drag, including its drop animation, is over.
		const idle = sortable.sortable.manager?.dragOperation.status.idle ?? true;
		if (!idle) {
			if (event.key.startsWith('Arrow')) event.preventDefault();
			return;
		}

		if (event.key === 'Delete') {
			event.preventDefault();
			onremove();
		} else if (selected && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
			event.preventDefault();
			onmove(event.key === 'ArrowUp' ? -1 : 1);
		}
	}
</script>

<li class="group relative" style={modeStyle(step.mode, readTheme?.())}>
	{#if index > 0}
		<!-- Link to the previous step, filling the gap between the two cards. -->
		<span
			data-step-link
			class="absolute bottom-full left-1/2 h-5 w-px -translate-x-1/2 bg-(--editor-divider)"
			aria-hidden="true"
		></span>
	{/if}
	<button
		bind:this={button}
		type="button"
		data-pipeline-step
		class={[
			'flex h-14 w-full cursor-pointer touch-pan-y items-center gap-3 overflow-hidden',
			'rounded-md border border-(--editor-divider) pr-12 text-left select-none',
			'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
			selected ? 'bg-tab-active' : 'bg-card hover:bg-accent'
		]}
		aria-current={selected ? 'true' : undefined}
		aria-describedby={describedby}
		onclick={onselect}
		onkeydown={handleKeydown}
		{@attach sortable.attach}
		{@attach register}
	>
		<span
			class="flex h-full w-10 shrink-0 items-center justify-center bg-(--mode-color) text-(--mode-text)"
		>
			<Icon class="size-5" aria-hidden="true" />
		</span>
		<span class="min-w-0 flex-1">
			<span class="flex items-center gap-1.5 text-sm font-medium">
				{#if regex.status === 'error'}
					<TriangleAlert class="size-4 shrink-0 text-destructive" aria-label="Error" />
				{/if}
				<span class="truncate">{name}</span>
			</span>
			<span class="block truncate text-xs text-foreground">
				{step.mode === 'substitution' ? 'Substitution' : 'Extraction'}
				{#if regex.status === 'ready'}
					· {regex.code}
				{/if}
			</span>
		</span>
	</button>
	{#if !sortable.isDragging}
		<button
			type="button"
			aria-label="Remove {name} from pipeline"
			title="Remove from pipeline"
			class="absolute top-1/2 right-1 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded hover:bg-accent
			hover:text-destructive focus-visible:opacity-100
			focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-md:size-11
			pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100"
			onclick={onremove}
		>
			<X class="size-4" />
		</button>
	{/if}
</li>
