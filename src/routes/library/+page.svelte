<script lang="ts">
	import * as Item from '#lib/components/ui/item/index.ts';
	import { ChevronRight, Regex } from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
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
						<a href={resolve(`/match?open=${regex.id}`)} {...props}>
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
						</a>
					{/snippet}
				</Item.Root>
			{/each}
		</Item.Group>
	{/if}
</div>
