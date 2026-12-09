<script lang="ts">
	import RegexBlockContainer from '#lib/components/RegexBlockContainer.svelte';
	import * as Blockly from 'blockly';
	import * as Resizable from '#lib/components/ui/resizable/index.ts';
	import RegexTokenTextAreaContainer from '#lib/components/RegexTokenTextAreaContainer.svelte';
	import { IsMobile } from '#lib/hooks/is-mobile.svelte.js';
	import type { PaneAPI } from 'paneforge';

	let { paneSize }: { paneSize: number } = $props();
	const isMobile = new IsMobile();
	let paneDirection: 'vertical' | 'horizontal' = $derived(
		isMobile.current ? 'vertical' : 'horizontal'
	);
	let regexPane: PaneAPI | undefined = $state();
	let inputPane: PaneAPI | undefined = $state();

	let workspace: Blockly.WorkspaceSvg;
	let codeOutput: string = $state('//');

	let regexInput = $derived.by(() => {
		try {
			if (codeOutput.startsWith('/')) {
				const closingSlash = codeOutput.lastIndexOf('/');
				if (closingSlash > 0) {
					const pattern = codeOutput.slice(1, closingSlash);
					const flags = codeOutput.slice(closingSlash + 1);
					return new RegExp(pattern, flags);
				}
			}

			return new RegExp(codeOutput);
		} catch {
			return new RegExp('');
		}
	});

	let r = () => {
		if (workspace) Blockly.svgResize(workspace);
	};
</script>

<Resizable.PaneGroup direction={paneDirection}>
	<Resizable.Pane
		bind:this={regexPane}
		class="min-w-0"
		onResize={r}
		defaultSize={50}
		collapsible
		collapsedSize={0}
	>
		<RegexBlockContainer bind:workspace bind:codeOutput></RegexBlockContainer>
	</Resizable.Pane>
	<Resizable.Handle
		collapseBeforePane={regexPane}
		collapseAfterPane={inputPane}
		onPaneToggle={r}
	/>
	<Resizable.Pane bind:this={inputPane} defaultSize={50} collapsible collapsedSize={0}>
		<RegexTokenTextAreaContainer bind:regexInput></RegexTokenTextAreaContainer>
	</Resizable.Pane>
</Resizable.PaneGroup>

<style>
</style>
