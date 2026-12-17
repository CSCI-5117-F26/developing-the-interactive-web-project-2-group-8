<script lang="ts">
<<<<<<< HEAD
	import RegexBlockContainer from '#lib/components/RegexBlockContainer.svelte';
	import * as Blockly from 'blockly';
	import * as Resizable from '#lib/components/ui/resizable/index.ts';
	import RegexTokenTextAreaContainer from '#lib/components/RegexTokenTextAreaContainer.svelte';
	import SubstitutionTextAreaContainer from '#lib/components/SubstitutionTextAreaContainer.svelte';
	import { IsMobile } from '#lib/hooks/is-mobile.svelte.js';
	import type { PaneAPI } from 'paneforge';

	const isMobile = new IsMobile();
	let paneDirection: 'vertical' | 'horizontal' = $derived(
		isMobile.current ? 'vertical' : 'horizontal'
	);
	let regexPane: PaneAPI | undefined = $state();
	let inputPane: PaneAPI | undefined = $state();
	let outputPane: PaneAPI | undefined = $state();

	let codeOutput: string = $state('//');
	let value: string = $state('');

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

	let modifier = (input: string, mod: string) => {
		if (regexInput.global) return input.replaceAll(regexInput, mod);
		else return input.replace(regexInput, mod);
<<<<<<< HEAD
=======
	};

	let r = () => {
		if (workspace) Blockly.svgResize(workspace);
>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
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
=======
	import RegexToolPage from '#lib/components/RegexToolPage.svelte';

	function modifier(regex: RegExp, input: string, mod: string) {
		if (regex.global) return input.replaceAll(regex, mod);
		else return input.replace(regex, mod);
	}
</script>

<RegexToolPage tool="Substitution" {modifier} />
>>>>>>> 22a9ced (extend offline to both substitution and extraction and remove old offline-match route)
