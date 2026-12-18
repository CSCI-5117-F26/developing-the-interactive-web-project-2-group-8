<script lang="ts">
	import { enhance } from '$app/forms';
	import * as Item from '#lib/components/ui/item/index.ts';
	import * as Tabs from '#lib/components/ui/tabs/index.ts';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.ts';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.ts';
	import { ChevronRight, Regex } from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import { goto, invalidateAll } from '$app/navigation';
	import { BlocklyDataConsumer } from '#lib/dataTypes/BlocklyDataConsumer.svelte.ts';
	import { TestStringDataConsumer } from '#lib/dataTypes/TestStringDataConsumer.svelte.ts';
	import Library from '#lib/components/Library/Library.svelte';
	import RenamePopup from '#lib/components/RenamePopup.svelte';
	import type { PageProps } from './$types';
	// import * as Resizable from '#lib/components/ui/resizable/index.ts';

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

	// async function previewRegex(id: string) {
	// 	const res = await fetch( `/api/regex/${id}`, {
	// 	"GET",
	// 	headers: { Accept: 'application/json', ...( body === undefined ? {} : { 'Content-Type': 'application/json' } ) },
	// 	body: body === undefined ? undefined : JSON.stringify( body )
	// } );
	// if ( !res.ok ) {
	// 	const message = await res.json().then( ( b ) => b?.message, () => undefined );
	// 	throw new ApiError( res.status, message ?? `Request failed (${ res.status })` );
	// }
	// }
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
			<DropdownMenu.Trigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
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
					<DropdownMenu.Item
						onSelect={() => {
							unpublishError = '';
							unpublishTarget = file;
						}}
					>
						Unpublish...
					</DropdownMenu.Item>
				{/if}
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</div>
{/snippet}

<RenamePopup consumer={() => BlocklyDataConsumer} onsaved={invalidateAll} />

<AlertDialog.Root
	open={unpublishTarget !== null}
	onOpenChange={(open) => {
		if (!open && !unpublishing) unpublishTarget = null;
	}}
>
	{#if unpublishTarget}
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Unpublish regex?</AlertDialog.Title>
				<AlertDialog.Description>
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

<div class="flex flex-row justify-between">
	<div class="flex h-full w-full max-w-2xl flex-col gap-4 overflow-y-auto p-6">
		<Tabs.Root bind:value={tab}>
			<Tabs.List variant="line">
				<Tabs.Trigger value="regex">Regexes</Tabs.Trigger>
				<Tabs.Trigger value="test_string">Test Strings</Tabs.Trigger>
				<Tabs.Trigger value="pipeline">Pipelines</Tabs.Trigger>
			</Tabs.List>
			<Tabs.Content value="regex">
				<h1 class="text-xl font-semibold">Saved Regexes</h1>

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
</div>
