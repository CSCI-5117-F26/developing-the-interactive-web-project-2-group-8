<script lang="ts">
	import * as Item from '#lib/components/ui/item/index.ts';
	import { ChevronRight, Regex } from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { BlocklyDataConsumer } from '#lib/dataTypes/BlocklyDataConsumer.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let opening = $state<string | null>(null);

	// Load the regex into the shared tab list as the active tab, then show it in Match.
	async function openRegex(id: string) {
		if (opening) return;
		opening = id;
		try {
			// open() reports its own errors; stay on the library if it failed.
			if (await BlocklyDataConsumer.open(id)) await goto(resolve('/match'));
		} finally {
			opening = null;
		}
	}
</script>

<div class="mx-auto flex h-full w-full max-w-2xl flex-col gap-4 overflow-y-auto p-6">
	<h1 class="text-xl font-semibold">Saved Regexes</h1>

	{#if data.regexes.length === 0}
		<p class="text-muted-foreground text-sm">
			Nothing saved yet. Use Save on a workspace tab in Match and it will show up here.
		</p>
	{:else}
		<Item.Group class="gap-2">
			{#each data.regexes as regex (regex.id)}
				<Item.Root variant="outline">
					{#snippet child({ props })}
						<button
							type="button"
							{...props}
							class="{props.class} w-full text-left disabled:opacity-60"
							disabled={opening !== null}
							aria-busy={opening === regex.id}
							onclick={() => openRegex(regex.id)}
						>
							<Item.Media variant="icon"><Regex /></Item.Media>
							<Item.Content>
								<Item.Title>{regex.name}</Item.Title>
								{#if regex.updated_at}
									<Item.Description>
										Updated {regex.updated_at.toLocaleString(undefined, {
											dateStyle: 'medium',
											timeStyle: 'short'
										})}
									</Item.Description>
								{/if}
							</Item.Content>
							<Item.Actions><ChevronRight class="size-4" /></Item.Actions>
						</button>
					{/snippet}
				</Item.Root>
			{/each}
		</Item.Group>
	{/if}
</div>
