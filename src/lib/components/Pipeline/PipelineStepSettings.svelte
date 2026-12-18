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

<div class="flex h-full min-h-0 flex-col gap-3 overflow-y-auto p-3">
	<h2 class="text-sm font-semibold">Step settings</h2>
	{#if step && regex}
		<div class="min-w-0">
			<h3 class="truncate text-sm font-medium">
				{index + 1}. {regex.status === 'loading'
					? 'Loading...'
					: (regex.name ?? 'Unavailable regex')}
			</h3>
			{#if regex.status === 'ready'}
				<code class="block truncate text-xs text-foreground" title={regex.code}>{regex.code}</code>
			{:else if regex.status === 'error'}
				<div class="flex flex-wrap items-center gap-2 text-xs text-destructive" role="alert">
					{regex.message}
					<Button variant="outline" size="sm" onclick={onretry}>Retry</Button>
				</div>
			{/if}
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<Label for="{id}-target">
				{step.mode === 'substitution' ? 'Replacement text' : 'Extraction template'}
			</Label>
			<Input
				id="{id}-target"
				class="min-w-32 flex-1 max-md:h-11"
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
		<p class="text-sm text-muted-foreground">Select a step to edit its settings.</p>
	{/if}
</div>
