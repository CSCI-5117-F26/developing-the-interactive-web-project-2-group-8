<script lang="ts">
	import RegexBlockContainer from '#lib/components/RegexBlockContainer.svelte';
	import * as Blockly from 'blockly';
	import * as Resizable from '#lib/components/ui/resizable/index.ts';
	import RegexTokenTextAreaContainer from '#lib/components/RegexTokenTextAreaContainer.svelte';
	import SubstitutionTextAreaContainer from '#lib/components/SubstitutionTextAreaContainer.svelte';
	import { IsMobile } from '#lib/hooks/is-mobile.svelte.js';
	import type { PaneAPI } from 'paneforge';
	import { substituteMatches, parseRegexCode } from '#lib/regexOperations.ts';

	const isMobile = new IsMobile();
	let paneDirection: 'vertical' | 'horizontal' = $derived(
		isMobile.current ? 'vertical' : 'horizontal'
	);
	let regexPane: PaneAPI | undefined = $state();
	let inputPane: PaneAPI | undefined = $state();
	let outputPane: PaneAPI | undefined = $state();

	let workspace: Blockly.WorkspaceSvg;
	let codeOutput: string = $state('//');
	let value: string = $state('');

	let regexInput = $derived(parseRegexCode(codeOutput));

	let modifier = (input: string, mod: string) => substituteMatches(regexInput, input, mod);

	let r = () => {
		if (workspace) Blockly.svgResize(workspace);
	};
</script>

<Resizable.PaneGroup direction={paneDirection}>
	<Resizable.Pane
		bind:this={regexPane}
		class="min-w-0"
		onResize={r}
		defaultSize={40}
		collapsible
		collapsedSize={0}
	>
		<RegexBlockContainer bind:workspace bind:codeOutput></RegexBlockContainer>
	</Resizable.Pane>
	<Resizable.Handle
		withHandle
		collapseBeforePane={regexPane}
		collapseAfterPane={inputPane}
		onPaneToggle={r}
	/>
	<Resizable.Pane bind:this={inputPane} defaultSize={30} collapsible collapsedSize={0}>
		<RegexTokenTextAreaContainer bind:regexInput bind:value></RegexTokenTextAreaContainer>
	</Resizable.Pane>
	<Resizable.Handle
		withHandle
		collapseBeforePane={inputPane}
		collapseAfterPane={outputPane}
		onPaneToggle={r}
	/>
	<Resizable.Pane bind:this={outputPane} defaultSize={30} collapsible collapsedSize={0}>
		<SubstitutionTextAreaContainer {modifier} bind:value></SubstitutionTextAreaContainer>
	</Resizable.Pane>
</Resizable.PaneGroup>
