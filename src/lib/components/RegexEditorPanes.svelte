<script lang="ts">
	import * as Blockly from 'blockly';
	import type { Snippet } from 'svelte';
	import RegexBlockContainer from '#lib/components/RegexBlockContainer.svelte';
	import RegexTokenTextAreaContainer from '#lib/components/RegexTokenTextAreaContainer.svelte';
	import { Button } from '#lib/components/ui/button';
	import * as Resizable from '#lib/components/ui/resizable/index.ts';

	let {
		codeOutput = $bindable('//'),
		regexInput = $bindable(new RegExp('')),
		value = $bindable(''),
		output,
		localOnly = false
	}: {
		codeOutput: string;
		regexInput: RegExp;
		value?: string;
		output?: Snippet;
		localOnly?: boolean;
	} = $props();

	const views = [
		{ id: 'blocks', label: 'Blocks' },
		{ id: 'test-text', label: 'Test Text' },
		{ id: 'output', label: 'Output' }
	] as const;
	let mobileView = $state<(typeof views)[number]['id']>('blocks');
	let mobileViews = $derived(output ? views : views.slice(0, 2));
	let blocksPane = $state<HTMLElement | null>(null);
	let workspace: Blockly.WorkspaceSvg;

	$effect(() => {
		if (!blocksPane) return;

		const observer = new ResizeObserver(([entry]) => {
			const { width, height } = entry.contentRect;
			if (workspace && width > 0 && height > 0) Blockly.svgResize(workspace);
		});
		observer.observe(blocksPane);

		return () => observer.disconnect();
	});
</script>

<div class="flex h-full min-h-0 flex-col md:contents">
	<div class={['grid shrink-0 gap-2 px-3 pt-2 md:hidden', output ? 'grid-cols-3' : 'grid-cols-2']}>
		{#each mobileViews as view (view.id)}
			<Button
				variant={mobileView === view.id ? 'secondary' : 'outline'}
				class="min-h-11"
				onclick={() => (mobileView = view.id)}
			>
				{view.label}
			</Button>
		{/each}
	</div>

	<Resizable.PaneGroup direction="horizontal" class="min-h-0 flex-1">
		<Resizable.Pane
			bind:ref={blocksPane}
			class={['min-w-0', mobileView !== 'blocks' && 'max-md:hidden']}
			defaultSize={output ? 40 : 50}
		>
			<RegexBlockContainer bind:workspace bind:codeOutput {localOnly} />
		</Resizable.Pane>
		<Resizable.Handle class="hidden md:flex" withHandle={Boolean(output)} />
		<Resizable.Pane
			class={['min-w-0', mobileView !== 'test-text' && 'max-md:hidden']}
			defaultSize={output ? 30 : 50}
		>
			<RegexTokenTextAreaContainer
				bind:regexInput
				bind:value
				{localOnly}
				class={localOnly ? 'h-full min-h-0' : 'max-md:h-full max-md:min-h-0'}
			/>
		</Resizable.Pane>
		{#if output}
			<Resizable.Handle class="hidden md:flex" withHandle />
			<Resizable.Pane
				class={['min-w-0', mobileView !== 'output' && 'max-md:hidden']}
				defaultSize={30}
			>
				{@render output()}
			</Resizable.Pane>
		{/if}
	</Resizable.PaneGroup>
</div>
