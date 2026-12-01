<script lang="ts">
	import RegexBlockContainer from '#lib/components/RegexBlockContainer.svelte';
	import * as Blockly from 'blockly';
	import * as Resizable from '#lib/components/ui/resizable/index.ts';
	import RegexTokenTextAreaContainer from '#lib/components/RegexTokenTextAreaContainer.svelte';
	import AuthGate from '#lib/components/Login/AuthGate.svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Save } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';

	let { paneSize }: { paneSize: number } = $props();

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

	let gate: AuthGate;
	let saving = $state(false);

	async function save() {
		saving = true;
		try {
			const response = await fetch('/match', {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ expression: codeOutput })
			});
			if (!response.ok) {
				const { message } = await response.json().catch(() => ({}));
				toast.error(message ?? 'Could not save your regex.');
				return;
			}
			toast.success('Regex saved!');
		} catch {
			toast.error('Could not reach the server.');
		} finally {
			saving = false;
		}
	}
</script>

<AuthGate bind:this={gate} />

<Resizable.PaneGroup direction="horizontal">
	<Resizable.Pane onResize={r} defaultSize={50}>
		<RegexBlockContainer bind:workspace bind:codeOutput>
			{#snippet actions()}
				<Button size="sm" disabled={saving} onclick={() => gate.run(save)}>
					<Save /> {saving ? 'Saving…' : 'Save'}
				</Button>
			{/snippet}
		</RegexBlockContainer>
	</Resizable.Pane>
	<Resizable.Handle />
	<Resizable.Pane defaultSize={50}>
		<RegexTokenTextAreaContainer bind:regexInput></RegexTokenTextAreaContainer>
	</Resizable.Pane>
</Resizable.PaneGroup>

<style>
</style>
