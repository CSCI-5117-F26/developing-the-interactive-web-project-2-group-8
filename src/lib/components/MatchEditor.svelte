<script lang="ts">
	import type { WorkspaceSvg } from 'blockly';
	import RegexEditorPanes from '#lib/components/RegexEditorPanes.svelte';

	let {
		localOnly = false,
		workspace = $bindable(),
		testText = $bindable('')
	}: { localOnly?: boolean; workspace?: WorkspaceSvg; testText?: string } = $props();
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

<RegexEditorPanes
	bind:codeOutput
	bind:regexInput
	bind:workspace
	bind:value={testText}
	{localOnly}
/>
