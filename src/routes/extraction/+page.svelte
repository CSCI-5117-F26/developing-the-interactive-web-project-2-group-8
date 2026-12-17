<script lang="ts">
<<<<<<< HEAD
	import RegexToolPage from '#lib/components/RegexToolPage.svelte';

	function modifier(regex: RegExp, input: string, mod: string) {
		const matches = regex.global
			? [...input.matchAll(regex)]
			: [input.match(regex)].filter((match): match is RegExpMatchArray => match !== null);

		const extracted = matches.map((match) =>
			mod.replace(/\$(\$|&|`|'|<[^>]+>|\d{1,2})/g, (token, specifier: string) => {
				if (specifier === '$') return '$';
				if (specifier === '&') return match[0];
				if (specifier === '`') return input.slice(0, match.index ?? 0);
				if (specifier === "'") {
					return input.slice((match.index ?? 0) + match[0].length);
				}

				if (specifier.startsWith('<')) {
					const name = specifier.slice(1, -1);
					return match.groups && Object.hasOwn(match.groups, name)
						? (match.groups[name] ?? '')
						: token;
				}

				const groupNumber = Number(specifier);
				if (groupNumber > 0 && groupNumber < match.length) {
					return match[groupNumber] ?? '';
				}

				if (specifier.length === 2) {
					const firstDigit = Number(specifier[0]);
					if (firstDigit > 0 && firstDigit < match.length) {
						return `${match[firstDigit] ?? ''}${specifier[1]}`;
					}
				}

				return token;
			})
		);

		return extracted.join('');
<<<<<<< HEAD
<<<<<<< HEAD
=======
	};
=======
	import RegexBlockContainer from '#lib/components/RegexBlockContainer.svelte';
	import * as Blockly from 'blockly';
	import * as Resizable from '#lib/components/ui/resizable/index.ts';
	import RegexTokenTextAreaContainer from '#lib/components/RegexTokenTextAreaContainer.svelte';
	import SubstitutionTextAreaContainer from '#lib/components/SubstitutionTextAreaContainer.svelte';
	import { IsMobile } from '#lib/hooks/is-mobile.svelte.js';
	import type { PaneAPI } from 'paneforge';
	import { extractMatches, parseRegexCode } from '#lib/regexOperations.ts';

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

	let modifier = (input: string, mod: string) => extractMatches(regexInput, input, mod);
>>>>>>> 1a45f4e (Input > Settings > Output)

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
	}
</script>

<RegexToolPage tool="Extraction" {modifier} />
>>>>>>> 22a9ced (extend offline to both substitution and extraction and remove old offline-match route)
