<script module lang="ts">
	export type RegexModifier = (regex: RegExp, input: string, template: string) => string;
</script>

<script lang="ts">
	import type { WorkspaceSvg } from 'blockly';
	import RegexEditorPanes from '#lib/components/RegexEditorPanes.svelte';
	import SubstitutionTextAreaContainer from '#lib/components/SubstitutionTextAreaContainer.svelte';
	import { parseRegexCode } from '#lib/regexOperations.ts';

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

	let regexInput = $derived(parseRegexCode(codeOutput));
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
