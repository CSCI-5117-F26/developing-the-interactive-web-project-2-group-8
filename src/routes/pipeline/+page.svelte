<script lang="ts">
	import { getContext, onDestroy, onMount, untrack } from 'svelte';
	import type { PaneAPI } from 'paneforge';
	import CodeMirrorEditor from '#lib/components/codemirror/CodeMirrorEditor.svelte';
	import PipelineStepSettings from '#lib/components/Pipeline/PipelineStepSettings.svelte';
	import PipelineWorkspace from '#lib/components/Pipeline/PipelineWorkspace.svelte';
	import SettingsConnector from '#lib/components/Pipeline/SettingsConnector.svelte';
	import RegexTokenTextAreaContainer from '#lib/components/RegexTokenTextAreaContainer.svelte';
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
	let paneDirection: 'vertical' | 'horizontal' = $derived(
		isMobile.current ? 'vertical' : 'horizontal'
	);
	let workspacePane: PaneAPI | undefined = $state();
	let sidePane: PaneAPI | undefined = $state();
	let inputPane: PaneAPI | undefined = $state();
	let settingsPane: PaneAPI | undefined = $state();
	let outputPane: PaneAPI | undefined = $state();

	// The input pane has no single regex to highlight => give one that never matches.
	const noHighlight = /(?!)/;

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

<!-- Stacked panes need >1 phone screen => page scrolls there. -->
<div class="relative h-svh max-md:h-[64rem]">
	<Resizable.PaneGroup direction={paneDirection}>
		<Resizable.Pane
			bind:this={workspacePane}
			class="min-w-0"
			defaultSize={isMobile.current ? 45 : 60}
			minSize={20}
			collapsible
			collapsedSize={0}
		>
			<PipelineWorkspace
				bind:this={workspace}
				bind:selectedId
				{regexes}
				savedRegexes={data.regexes}
				savedPipelines={data.pipelines}
			/>
		</Resizable.Pane>
		<Resizable.Handle withHandle collapseBeforePane={workspacePane} collapseAfterPane={sidePane} />
		<Resizable.Pane
			bind:this={sidePane}
			class="min-w-0"
			defaultSize={isMobile.current ? 55 : 40}
			minSize={20}
			collapsible
			collapsedSize={0}
		>
			<Resizable.PaneGroup direction="vertical">
				<Resizable.Pane
					bind:this={inputPane}
					defaultSize={33}
					minSize={10}
					collapsible
					collapsedSize={0}
				>
					<RegexTokenTextAreaContainer compact regexInput={noHighlight} bind:value={input} />
				</Resizable.Pane>
				<Resizable.Handle
					withHandle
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
					<div bind:this={settingsElement} class="h-full" data-pipeline-settings>
						<PipelineStepSettings
							step={selected}
							index={selectedIndex}
							regex={selected && regexes.get(selected.regexId)}
							onchange={updateSelected}
							onretry={() => selected && regexes.load(selected.regexId)}
						/>
					</div>
				</Resizable.Pane>
				<Resizable.Handle
					withHandle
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
					<div class="flex h-full min-h-0 flex-col gap-1 p-2 text-xs" data-pipeline-output>
						<h2 class="text-sm font-semibold">Output</h2>
						{#if result.stopped?.loading}
							<p role="status">Loading regexes...</p>
						{:else if result.stopped}
							<p class="text-destructive" role="alert">
								Stopped at step {result.stopped.index + 1}: {result.stopped.message} Showing the result
								up to that step.
							</p>
						{/if}
						<CodeMirrorEditor readonly value={result.output} />
					</div>
				</Resizable.Pane>
			</Resizable.PaneGroup>
		</Resizable.Pane>
	</Resizable.PaneGroup>

	{#if selected && !isMobile.current}
		<SettingsConnector
			step={() => workspace?.getStepElement(selected.id)}
			viewport={() => workspace?.getChainElement()}
			settings={() => settingsElement}
			style={modeStyle(selected.mode, readTheme?.())}
		/>
	{/if}
</div>
