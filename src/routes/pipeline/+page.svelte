<script lang="ts">
	import { getContext, onDestroy, onMount, untrack } from 'svelte';
	import type { PaneAPI } from 'paneforge';
	import CodeMirrorEditor from '#lib/components/codemirror/CodeMirrorEditor.svelte';
	import PipelineStepSettings from '#lib/components/Pipeline/PipelineStepSettings.svelte';
	import PipelineWorkspace from '#lib/components/Pipeline/PipelineWorkspace.svelte';
	import SettingsConnector from '#lib/components/Pipeline/SettingsConnector.svelte';
	import RegexTokenTextAreaContainer from '#lib/components/RegexTokenTextAreaContainer.svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Resizable from '#lib/components/ui/resizable/index.ts';
	import { PipelineDataConsumer } from '#lib/dataTypes/PipelineDataConsumer.svelte.ts';
	import { RegexResolver } from '#lib/dataTypes/RegexResolver.svelte.ts';
	import { IsMobile } from '#lib/hooks/is-mobile.svelte.js';
	import { modeStyle, runPipeline, type PipelineStep } from '#lib/pipeline.ts';
	import { themeContext, type ActiveTheme } from '#lib/themes.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const readTheme = getContext<(() => ActiveTheme) | undefined>(themeContext);
	const isMobile = new IsMobile();
	const views = [
		{ id: 'steps', label: 'Steps' },
		{ id: 'input', label: 'Input' },
		{ id: 'settings', label: 'Settings' },
		{ id: 'output', label: 'Output' }
	] as const;
	let mobileView = $state<(typeof views)[number]['id']>('steps');
	let inputPane: PaneAPI | undefined = $state();
	let settingsPane: PaneAPI | undefined = $state();
	let outputPane: PaneAPI | undefined = $state();

	const regexes = new RegexResolver();
	let workspace: PipelineWorkspace | undefined = $state();
	let settingsElement: HTMLElement | undefined = $state();
	let input = $state('');
	let selectedId = $state<string | null>(null);

	let steps = $derived(PipelineDataConsumer.active?.steps ?? []);
	let selectedIndex = $derived(steps.findIndex((step) => step.id === selectedId));
	let selected = $derived(steps[selectedIndex]);
	let result = $derived(runPipeline(steps, input, (id) => regexes.get(id)));

	$effect(() => {
		const ids = steps.map((step) => step.regexId);
		untrack(() => {
			for (const id of ids) if (!regexes.has(id)) void regexes.load(id);
		});
	});

	onMount(() => {
		PipelineDataConsumer.initializeWorkspace(true);
	});

	onDestroy(() => {
		PipelineDataConsumer.detachWorkspace();
	});

	function updateSelected(change: Partial<PipelineStep>) {
		PipelineDataConsumer.active?.setSteps(
			steps.map((step) => (step.id === selectedId ? { ...step, ...change } : step))
		);
	}
</script>

<!-- https://svelte.dev/docs/svelte/snippet#Passing-snippets-to-components -->
{#snippet chain()}
	<PipelineWorkspace
		bind:this={workspace}
		bind:selectedId
		{regexes}
		savedRegexes={data.regexes}
		savedPipelines={data.pipelines}
	/>
{/snippet}

{#snippet inputEditor()}
	<RegexTokenTextAreaContainer compact bind:value={input} />
{/snippet}

{#snippet settingsPanel()}
	<div bind:this={settingsElement} class="h-full min-h-0" data-pipeline-settings>
		<PipelineStepSettings
			step={selected}
			index={selectedIndex}
			regex={selected && regexes.get(selected.regexId)}
			onchange={updateSelected}
			onretry={() => selected && regexes.load(selected.regexId)}
		/>
	</div>
{/snippet}

{#snippet outputEditor()}
	<div class="flex h-full min-h-0 flex-col gap-1 p-3" data-pipeline-output>
		<h2 class="text-sm font-semibold">Output</h2>
		{#if result.stopped?.loading}
			<p class="text-xs text-muted-foreground" role="status">Loading regexes...</p>
		{:else if result.stopped}
			<p class="text-xs text-destructive" role="alert">
				Stopped at step {result.stopped.index + 1}. {result.stopped.message} Showing the result up to
				that step.
			</p>
		{/if}
		<CodeMirrorEditor readonly value={result.output} />
	</div>
{/snippet}

{#if isMobile.current}
	<div class="flex h-full min-h-0 flex-col">
		<div class="grid shrink-0 grid-cols-4 gap-1.5 px-3 pt-2">
			{#each views as view (view.id)}
				<Button
					variant={mobileView === view.id ? 'secondary' : 'outline'}
					class={[
						'min-h-11 px-2 transition-none',
						mobileView === view.id && 'underline underline-offset-4'
					]}
					onclick={() => (mobileView = view.id)}
				>
					{view.label}
				</Button>
			{/each}
		</div>
		<div class={['min-h-0 flex-1', mobileView !== 'steps' && 'hidden']}>
			{@render chain()}
		</div>
		<div class={['min-h-0 flex-1', mobileView !== 'input' && 'hidden']}>
			{@render inputEditor()}
		</div>
		<div class={['min-h-0 flex-1', mobileView !== 'settings' && 'hidden']}>
			{@render settingsPanel()}
		</div>
		<div class={['min-h-0 flex-1', mobileView !== 'output' && 'hidden']}>
			{@render outputEditor()}
		</div>
	</div>
{:else}
	<div class="relative h-dvh">
		<Resizable.PaneGroup direction="horizontal">
			<Resizable.Pane class="min-w-0" defaultSize={60} minSize={20}>
				{@render chain()}
			</Resizable.Pane>
			<Resizable.Handle
				withHandle
				class="[--border:var(--editor-divider)] hover:bg-foreground/50"
			/>
			<Resizable.Pane class="min-w-0" defaultSize={40} minSize={20}>
				<Resizable.PaneGroup direction="vertical">
					<Resizable.Pane
						bind:this={inputPane}
						defaultSize={33}
						minSize={10}
						collapsible
						collapsedSize={0}
					>
						{@render inputEditor()}
					</Resizable.Pane>
					<Resizable.Handle
						class="[--border:var(--editor-divider)] hover:bg-foreground/50"
						collapseBeforePane={inputPane}
						collapseAfterPane={settingsPane}
					/>
					<Resizable.Pane
						bind:this={settingsPane}
						defaultSize={34}
						minSize={10}
						collapsible
						collapsedSize={0}
					>
						{@render settingsPanel()}
					</Resizable.Pane>
					<Resizable.Handle
						class="[--border:var(--editor-divider)] hover:bg-foreground/50"
						collapseBeforePane={settingsPane}
						collapseAfterPane={outputPane}
					/>
					<Resizable.Pane
						bind:this={outputPane}
						defaultSize={33}
						minSize={10}
						collapsible
						collapsedSize={0}
					>
						{@render outputEditor()}
					</Resizable.Pane>
				</Resizable.PaneGroup>
			</Resizable.Pane>
		</Resizable.PaneGroup>

		{#if selected}
			<SettingsConnector
				step={() => workspace?.getStepElement(selected.id)}
				viewport={() => workspace?.getChainElement()}
				settings={() => settingsElement}
				style={modeStyle(selected.mode, readTheme?.())}
			/>
		{/if}
	</div>
{/if}
