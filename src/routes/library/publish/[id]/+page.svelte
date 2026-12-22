<script lang="ts">
	import * as Blockly from 'blockly';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import '#lib/components/blockly/Blocks.ts';
	import { workspaceToRegexParts } from '#lib/components/blockly/BlockGenerator.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let preview = $state<{ pattern: string; flags: string }>();
	let previewError = $state('');

	$effect(() => {
		preview = undefined;
		previewError = '';
		const workspace = new Blockly.Workspace();
		try {
			// https://docs.blockly.com/guides/get-started/save-and-load/
			Blockly.serialization.workspaces.load(JSON.parse(data.workspace.data), workspace);
			const { pattern, flags } = workspaceToRegexParts(workspace);
			if (!pattern) {
				previewError = 'Add a pattern in Match and save the workspace before publishing.';
				return;
			}
			new RegExp(pattern, flags);
			preview = { pattern, flags };
		} catch {
			previewError = 'Could not generate a valid regex from this saved workspace.';
		} finally {
			workspace.dispose();
		}
	});
</script>

<section class="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
	<h1 class="text-xl font-semibold">Publish regex</h1>

	{#if preview}
		<p class="text-sm text-muted-foreground">
			Anyone can see this name and expression in Explore and open a copy of the saved blocks,
			including their text and comments. Publishing again updates the listing.
		</p>
		<div class="flex min-w-0 flex-col gap-2 rounded-md border p-3">
			<h2 class="font-semibold wrap-anywhere">{data.workspace.name}</h2>
			<code class="block rounded bg-muted px-2 py-1 text-sm wrap-anywhere whitespace-pre-wrap"
				>/{preview.pattern}/{preview.flags}</code
			>
		</div>
		{#if form?.message}
			<p class="text-sm text-destructive">{form.message}</p>
		{/if}
		<form method="POST" use:enhance class="flex flex-wrap gap-2">
			<input type="hidden" name="revision" value={data.workspace.revision} />
			<input type="hidden" name="pattern" value={preview.pattern} />
			<input type="hidden" name="flags" value={preview.flags} />
			<Button type="submit">Publish</Button>
			<Button href={resolve('/library')} variant="outline">Cancel</Button>
		</form>
	{:else}
		<p class="text-sm text-muted-foreground">{previewError || 'Preparing preview...'}</p>
		<div><Button href={resolve('/library')} variant="outline">Back to My Library</Button></div>
	{/if}
</section>
