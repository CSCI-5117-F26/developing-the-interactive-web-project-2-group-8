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
	import { PipelineDataConsumer } from '#lib/dataTypes/PipelineDataConsumer.svelte.ts';
	import type { ItemType } from '#lib/dataTypes/IDataConsumer.svelte.ts';
	import Library from '#lib/components/Library/Library.svelte';
	import DeletePopup from '#lib/components/DeletePopup.svelte';
	import RenamePopup from '#lib/components/RenamePopup.svelte';
	import { createFolder, deleteFolder } from '#lib/libraryFolders.ts';
	import type { PageProps } from './$types';
	import RenameFolder from '#lib/components/Library/RenameFolder.svelte';

	let { data }: PageProps = $props();

	let opening = $state<string | null>(null);
	let unpublishTarget = $state<{ id: string; name: string } | null>(null);
	let unpublishing = $state(false);
	let unpublishError = $state('');

	let tab = $state('regex');
	// Kept so each tab remembers folder while other tabs are shown.
	let folderIds = $state<Record<ItemType, string | null>>({
		regex: null,
		test_string: null,
		pipeline: null
	});

	// Errors propagate to Library, shown under the folder name field.
	async function addFolder(type: ItemType, name: string, parentId: string | null) {
		await createFolder(type, name, parentId);
		await invalidateAll();
	}

	async function removeFolder(type: ItemType, folderId: string) {
		await deleteFolder(type, folderId);
		await invalidateAll();
	}

	let folder_rename_open = $state(false);
	let folder_rename_id = $state('');
	let folder_rename_type = $state('');
	let folder_rename_parent_id = $state<string | null>(null);

	function openFolderRename(id : string, type: ItemType, parentId: string | null) {
		folder_rename_open = true;
		folder_rename_id = id;
		folder_rename_type = type;
		folder_rename_parent_id = parentId
    }

	function renameTestString(id: string, name: string) {
		TestStringDataConsumer.renameSavedItem(id, name)
	}

	function deleteTestString(id: string, name: string) {
		TestStringDataConsumer.deleteSavedItem(id, name)
	}

	function renamePipeline(id: string, name: string) {
		TestStringDataConsumer.renameSavedItem(id, name)
	}

	function deletePipeline(id: string, name: string) {
		TestStringDataConsumer.deleteSavedItem(id, name)
	}

	async function openPipeline(id: string) {
		if (opening) return;
		opening = id;
		try {
			// open() reports its own errors; stay on the library if it failed.
			if (await PipelineDataConsumer.open(id)) await goto(resolve('/pipeline'));
		} finally {
			opening = null;
		}
	}

	// Load regex into shared tab list as active tab, then show in Match.
	async function openRegex(id: string) {
		if (opening) return;
		opening = id;
		try {
			// open() reports own errors -> stay on the library if it failed.
			if (await BlocklyDataConsumer.open(id)) await goto(resolve('/match'));
		} finally {
			opening = null;
		}
	}

	async function openTestString(id: string) {
		if (opening) return;
		opening = id;
		try {
			// open() reports its own errors -> stay on the library if it failed.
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
<RenamePopup consumer={() => TestStringDataConsumer} onsaved={invalidateAll} />
<RenamePopup consumer={() => PipelineDataConsumer} onsaved={invalidateAll} />
<DeletePopup
	consumer={() => BlocklyDataConsumer}
	ondeleted={invalidateAll}
	description={data.publishedWorkspaceIds.includes(BlocklyDataConsumer.popupTarget?.uuid ?? '')
		? 'The public copy stays in Explore. You can remove it from Published listings.'
		: undefined}
/>
<DeletePopup
	consumer={() => TestStringDataConsumer}
	ondeleted={invalidateAll}
/>
<DeletePopup
	consumer={() => PipelineDataConsumer}
	ondeleted={invalidateAll}
/>
<RenameFolder bind:open={folder_rename_open}
	bind:folderId={folder_rename_id}
	bind:type={folder_rename_type}
	bind:parentId={folder_rename_parent_id}
/>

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
			<!-- <h1 class="text-xl font-semibold">Saved Regexes</h1> -->

			<Library
				files={data.regexes.files}
				folders={data.regexes.folders}
				bind:folder_id={folderIds.regex}
				oncreatefolder={(name, parentId) => addFolder('regex', name, parentId)}
				ondeletefolder={(folderId) => removeFolder('regex', folderId)}
				onrenamefolder={(folderId, parentId) => openFolderRename(folderId, "regex", parentId )}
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
			<!-- <h1 class="text-xl font-semibold">Saved Test Strings</h1> -->

			<Library
				files={data.test_strings.files}
				folders={data.test_strings.folders}
				bind:folder_id={folderIds.test_string}
				oncreatefolder={(name, parentId) => addFolder('test_string', name, parentId)}
				ondeletefolder={(folderId) => removeFolder('test_string', folderId)}
				onrenamefolder={(folderId, parentId) => openFolderRename(folderId, "test_string", parentId )}
				selected_id={null}
				onopen={openTestString}
				onrenamefile={(id, name) => renameTestString(id, name)}
				ondeletefile={(id, name) => deleteTestString(id, name)}
			/>
		</Tabs.Content>
		<Tabs.Content value="pipeline" class="space-y-3">
			<!-- <h1 class="text-xl font-semibold">Saved Pipelines</h1> -->

			<Library
				files={data.pipelines.files}
				folders={data.pipelines.folders}
				bind:folder_id={folderIds.pipeline}
				oncreatefolder={(name, parentId) => addFolder('pipeline', name, parentId)}
				ondeletefolder={(folderId) => removeFolder('pipeline', folderId)}
				onrenamefolder={(folderId, parentId) => openFolderRename(folderId, 'pipeline', parentId )}
				selected_id={null}
				onopen={openPipeline}
				onrenamefile={(id, name) => renamePipeline(id, name)}
				ondeletefile={(id, name) => deletePipeline(id, name)}
			/>
		</Tabs.Content>
	</Tabs.Root>
</div>
