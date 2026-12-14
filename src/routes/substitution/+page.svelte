<script lang="ts">
	import RegexEditorPanes from '#lib/components/RegexEditorPanes.svelte';
	import SubstitutionTextAreaContainer from '#lib/components/SubstitutionTextAreaContainer.svelte';

	let { paneSize }: { paneSize: number } = $props();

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
	};
</script>

<RegexEditorPanes bind:codeOutput bind:regexInput bind:value>
	{#snippet output()}
		<SubstitutionTextAreaContainer {modifier} bind:value />
	{/snippet}
</RegexEditorPanes>
