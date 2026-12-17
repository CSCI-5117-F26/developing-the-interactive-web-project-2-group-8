<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import type { PipelineStep, ResolvedRegex } from '#lib/pipeline.ts';
	import ModePicker from './ModePicker.svelte';

	type PipelineStepSettingsProps = {
		step?: PipelineStep;
		index: number;
		regex?: ResolvedRegex;
		onchange: (change: Partial<Pick<PipelineStep, 'mode' | 'target'>>) => void;
		onretry: () => void;
	};
	let { step, index, regex, onchange, onretry }: PipelineStepSettingsProps = $props();

	const id = $props.id();
</script>

<div class="flex h-full flex-col gap-4 overflow-y-auto p-3">
	{#if step && regex}
		<div class="min-w-0">
			<h2 class="truncate text-sm font-semibold">
				{index + 1}. {regex.status === 'loading'
					? 'Loading...'
					: (regex.name ?? 'Unavailable regex')}
			</h2>
			{#if regex.status === 'ready'}
				<code class="block truncate text-xs opacity-75" title={regex.code}>{regex.code}</code>
			{:else if regex.status === 'error'}
				<div class="flex flex-wrap items-center gap-2 text-xs text-destructive" role="alert">
					{regex.message}
					<Button variant="outline" size="sm" onclick={onretry}>Retry</Button>
				</div>
			{/if}
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<Label for="{id}-target">
				{step.mode === 'substitution' ? 'Substitute for:' : 'Extraction Template:'}
			</Label>
			<Input
				id="{id}-target"
				class="min-w-32 flex-1 placeholder:text-muted-foreground/50"
				autocorrect="off"
				autocomplete="off"
				placeholder={step.mode === 'substitution'
					? 'Replacement Text'
					: 'Template, such as $& for full match'}
				bind:value={() => step.target, (target) => onchange({ target })}
			/>
		</div>
		<ModePicker mode={step.mode} onchange={(mode) => onchange({ mode })} />
	{:else}
		<p class="m-auto text-center text-sm opacity-75">Select a RegEx to edit its settings.</p>
	{/if}
</div>
