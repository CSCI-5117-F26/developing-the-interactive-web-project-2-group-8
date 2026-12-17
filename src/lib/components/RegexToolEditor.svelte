<script module lang="ts">
	export type RegexModifier = (regex: RegExp, input: string, template: string) => string;
</script>

<script lang="ts">
	import type { WorkspaceSvg } from 'blockly';
	import RegexEditorPanes from '#lib/components/RegexEditorPanes.svelte';
	import SubstitutionTextAreaContainer from '#lib/components/SubstitutionTextAreaContainer.svelte';

	let {
		localOnly = false,
		workspace = $bindable(),
		testText = $bindable(''),
		template = $bindable(''),
		modifier
	}: {
		localOnly?: boolean;
		workspace?: WorkspaceSvg;
		testText?: string;
		template?: string;
		modifier?: RegexModifier;
	} = $props();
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
</script>

<!-- https://svelte.dev/docs/svelte/snippet#Passing-snippets-to-components -->
{#snippet output()}
	{#if modifier}
		{@const modify = modifier}
		<SubstitutionTextAreaContainer
			modifier={(input, text) => modify(regexInput, input, text)}
			bind:value={testText}
			bind:template
			{localOnly}
		/>
	{/if}
{/snippet}

<RegexEditorPanes
	bind:codeOutput
	bind:regexInput
	bind:workspace
	bind:value={testText}
	output={modifier ? output : undefined}
	{localOnly}
/>
