<script lang="ts">
	import { enhance } from '$app/forms';
	import * as Tabs from '#lib/components/ui/tabs/index.ts';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.ts';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.ts';
	import { resolve } from '$app/paths';
	import { goto, invalidateAll } from '$app/navigation';
	import { BlocklyDataConsumer } from '#lib/dataTypes/BlocklyDataConsumer.svelte.ts';
	import { TestStringDataConsumer } from '#lib/dataTypes/TestStringDataConsumer.svelte.ts';
	import Library from '#lib/components/Library/Library.svelte';
	import DeletePopup from '#lib/components/DeletePopup.svelte';
	import RenamePopup from '#lib/components/RenamePopup.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let opening = $state<string | null>(null);
	let unpublishTarget = $state<{ id: string; name: string } | null>(null);
	let unpublishing = $state(false);
	let unpublishError = $state('');

	let tab = $state('regex');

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

	async function openTestString(id: string) {
		if (opening) return;
		opening = id;
		try {
			// open() reports its own errors; stay on the library if it failed.
			if (await TestStringDataConsumer.open(id)) await goto(resolve('/match'));
		} finally {
			opening = null;
		}
	}

	function openUnpublish(file: { id: string; name: string }) {
		unpublishError = '';
		unpublishTarget = file;
	}
</script>

{#snippet workspaceActions(file: { id: string; name: string })}
	{@const published = data.publishedWorkspaceIds.includes(file.id)}
	<div class="flex shrink-0 flex-col items-end gap-1">
		{#if published}
			<span class="rounded bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
				Published
			</span>
		{/if}
		<DropdownMenu.Root>
			<DropdownMenu.Trigger
				class={buttonVariants({ variant: 'outline', size: 'sm', class: 'max-sm:min-h-11' })}
			>
				Actions
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="end">
				<DropdownMenu.Item onSelect={() => BlocklyDataConsumer.renameSavedItem(file.id, file.name)}>
					Rename...
				</DropdownMenu.Item>
				<DropdownMenu.Item onSelect={() => goto(resolve('/library/publish/[id]', { id: file.id }))}>
					Publish...
				</DropdownMenu.Item>
				{#if published}
					<DropdownMenu.Item onSelect={() => openUnpublish(file)}>Unpublish...</DropdownMenu.Item>
				{/if}
				<DropdownMenu.Separator />
				<DropdownMenu.Item
					variant="destructive"
					onSelect={() => BlocklyDataConsumer.deleteSavedItem(file.id, file.name)}
				>
					Delete...
				</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</div>
{/snippet}

<RenamePopup consumer={() => BlocklyDataConsumer} onsaved={invalidateAll} />
<DeletePopup
	consumer={() => BlocklyDataConsumer}
	ondeleted={invalidateAll}
	description={data.publishedWorkspaceIds.includes(BlocklyDataConsumer.popupTarget?.uuid ?? '')
		? 'The public copy stays in Explore. You can remove it from Published listings.'
		: undefined}
/>

<AlertDialog.Root
	open={unpublishTarget !== null}
	onOpenChange={(open) => {
		if (!open && !unpublishing) unpublishTarget = null;
	}}
>
	{#if unpublishTarget}
		<AlertDialog.Content class="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto">
			<AlertDialog.Header>
				<AlertDialog.Title>Unpublish regex?</AlertDialog.Title>
				<AlertDialog.Description class="wrap-anywhere">
					Remove the public listing for “{unpublishTarget.name}” from Explore.
				</AlertDialog.Description>
			</AlertDialog.Header>
			{#if unpublishError}
				<p class="text-sm text-destructive">{unpublishError}</p>
			{/if}
			<form
				method="POST"
				action="?/unpublish"
				use:enhance={() => {
					unpublishing = true;
					return async ({ result, update }) => {
						try {
							await update();
							if (result.type === 'success') unpublishTarget = null;
							if (result.type === 'failure') {
								unpublishError = String(
									result.data?.unpublishError ?? 'Could not unpublish this regex.'
								);
							}
						} finally {
							unpublishing = false;
						}
					};
				}}
			>
				<input type="hidden" name="id" value={unpublishTarget.id} />
				<AlertDialog.Footer>
					<AlertDialog.Cancel disabled={unpublishing}>Cancel</AlertDialog.Cancel>
					<Button type="submit" variant="destructive" disabled={unpublishing}>Unpublish</Button>
				</AlertDialog.Footer>
			</form>
		</AlertDialog.Content>
	{/if}
</AlertDialog.Root>

<div class="mx-auto w-full max-w-2xl p-3 sm:p-6">
	<Tabs.Root bind:value={tab}>
		<Tabs.List variant="line" class="h-auto max-w-full flex-wrap">
			<Tabs.Trigger value="regex">Regexes</Tabs.Trigger>
			<Tabs.Trigger value="test_string">Test Strings</Tabs.Trigger>
			<Tabs.Trigger value="pipeline">Pipelines</Tabs.Trigger>
		</Tabs.List>
		<Tabs.Content value="regex" class="space-y-3">
			<h1 class="text-xl font-semibold">Saved Regexes</h1>

<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
				<Library files={data.regexes} selected_id={null} onopen={openRegex}/>
=======
				<Library
					files={data.regexes}
					selected_id={null}
					onopen={openRegex}
					actions={workspaceActions}
				/>
>>>>>>> d8cadbd (add basic ability to view and publish regexes)
			</Tabs.Content>
			<Tabs.Content value="test_string">
				<h1 class="text-xl font-semibold">Saved Test Strings</h1>

				<Library files={data.test_strings} selected_id={null} onopen={openTestString}/>
			</Tabs.Content>
		</Tabs.Root>
	</div>
	<div style="border-left: 1px solid var(--foreground); height: vh"></div>
	<div class="flex h-full w-full max-w-2xl flex-col gap-4 overflow-y-auto p-6">
		<textarea>
			The preview data goes here
		</textarea>
	</div>
=======
	{#if data.regexes.length === 0}
		<p class="text-sm text-muted-foreground">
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
>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
=======
			<Library
				files={data.regexes}
				selected_id={null}
				onopen={openRegex}
				actions={workspaceActions}
			/>
			{#if data.publishedCopies.length > 0}
				<section class="mt-3 grid gap-2">
					<h2 class="font-semibold">Published listings</h2>
					<ul class="grid grid-cols-1 gap-2">
						{#each data.publishedCopies as publication (publication.id)}
							<li
								class="flex items-center gap-3 rounded-md border bg-card p-3 text-card-foreground"
							>
								<span class="min-w-0 flex-1 wrap-anywhere">{publication.name}</span>
								<Button size="sm" variant="outline" onclick={() => openUnpublish(publication)}>
									Unpublish...
								</Button>
							</li>
						{/each}
					</ul>
				</section>
			{/if}
		</Tabs.Content>
		<Tabs.Content value="test_string" class="space-y-3">
			<h1 class="text-xl font-semibold">Saved Test Strings</h1>

			<Library files={data.test_strings} selected_id={null} onopen={openTestString} />
		</Tabs.Content>
	</Tabs.Root>
>>>>>>> f5eb38a (add workspace deletion to my library and refine ui)
</div>
