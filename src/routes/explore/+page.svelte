<script lang="ts">
	import * as Blockly from 'blockly';
	import { onDestroy } from 'svelte';
	import { toast } from 'svelte-sonner';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import '#lib/components/blockly/Blocks.ts';
	import { BlocklyDataConsumer } from '#lib/dataTypes/BlocklyDataConsumer.svelte.ts';
	import { TestStringDataConsumer } from '#lib/dataTypes/TestStringDataConsumer.svelte.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let openingId = $state<string | null>(null);
	let disposed = false;

	onDestroy(() => {
		disposed = true;
	});

	async function openWorkspace(id: string) {
		if (openingId) return;
		openingId = id;
		let copyId: string | undefined;
		let inputId: string | undefined;

		try {
			const response = await fetch(resolve('/api/public-regex/[id]', { id }));
			if (response.status === 404) {
				if (!disposed) toast.error('This shared workspace is no longer available.');
				return;
			}
			if (!response.ok) throw new Error('Could not load the shared workspace');
			const published: { name: string; data: string } = await response.json();
			if (disposed) return;

			const workspace = new Blockly.Workspace();
			try {
				Blockly.serialization.workspaces.load(JSON.parse(published.data), workspace);
			} finally {
				workspace.dispose();
			}

			// create() assigns a fresh ID to the unsaved copy.
			copyId = BlocklyDataConsumer.create(published.name, published.data).uuid;
			inputId = TestStringDataConsumer.create().uuid;
			TestStringDataConsumer.activate(inputId);
			BlocklyDataConsumer.activate(copyId);
			await goto(resolve('/match'));
		} catch {
			if (copyId) BlocklyDataConsumer.close(copyId);
			if (inputId) TestStringDataConsumer.close(inputId);
			if (!disposed) toast.error('Could not open this shared workspace.');
		} finally {
			openingId = null;
		}
	}
</script>

<section class="mx-auto flex w-full max-w-2xl flex-col gap-4 p-3 sm:p-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<h1 class="text-xl font-semibold">Public regexes</h1>
		<form method="GET" action={resolve('/explore')} class="flex flex-wrap items-end gap-2">
			<div class="flex flex-col gap-1 text-sm">
				<label for="explore-entry-limit">Entries shown</label>
				<select
					id="explore-entry-limit"
					name="limit"
					class="h-8 cursor-pointer rounded-md border border-input bg-background px-2 text-foreground focus-visible:ring-2 focus-visible:ring-ring max-sm:h-11"
				>
					{#each data.limitOptions as limit (limit)}
						<option value={limit} selected={limit === data.limit}>{limit}</option>
					{/each}
				</select>
			</div>
			<Button variant="outline" size="sm" type="submit" class="max-sm:min-h-11">Apply</Button>
		</form>
	</div>

	{#if data.regexes.length === 0}
		<p class="text-sm text-muted-foreground">No public regexes have been published yet.</p>
	{:else}
		<ul class="flex flex-col gap-3">
			{#each data.regexes as regex (regex.id)}
				<li class="flex min-w-0 flex-col gap-2 rounded-md border bg-card p-3 text-card-foreground">
					<h2 class="font-semibold wrap-anywhere">{regex.name}</h2>
					<code
						class="block min-w-0 rounded border bg-background px-2 py-1 text-sm wrap-anywhere whitespace-pre-wrap text-foreground"
						>/{regex.pattern}/{regex.flags}</code
					>
					{#if regex.hasWorkspace}
						<Button
							variant="outline"
							size="sm"
							class="self-start max-sm:min-h-11"
							disabled={openingId !== null}
							onclick={() => openWorkspace(regex.id)}
						>
							{openingId === regex.id ? 'Opening...' : 'Open in Match'}
						</Button>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</section>
