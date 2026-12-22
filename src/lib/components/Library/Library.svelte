<script lang="ts">
	import type { Snippet } from 'svelte';
	import { FolderPlus } from '@lucide/svelte';
	import LibraryFile from '#lib/components/Library/LibraryFile.svelte';
	import LibraryFolder from '#lib/components/Library/LibraryFolder.svelte';
	import * as Breadcrumb from '#lib/components/ui/breadcrumb/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Field from '#lib/components/ui/field/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import * as Pagination from '#lib/components/ui/pagination/index.ts';
	import {
		MAX_FOLDER_NAME_LENGTH,
		type FolderSummary,
		type LibraryItem
	} from '#lib/libraryFolders.ts';

	let {
		files,
		folders = [],
		folder_id = $bindable(null),
		selected_id = null,
		onpreview,
		publishHref,
		actions,
		onopen,
		oncreatefolder,
        onrenamefolder,
        ondeletefolder,
        onrenamefile,
        ondeletefile,
		rootLabel = 'Library',
		per_page = 12,
		emptyMessage = 'Nothing saved yet. Use Save on a workspace tab and it will show up here.'
	}: {
		files: LibraryItem[];
		folders?: FolderSummary[];
		// Folder being viewed. Bindable so SaveAs can save into it.
		folder_id?: string | null;
		selected_id: string | null;
		onpreview?: (id: string) => void;
		publishHref?: (id: string) => string;
		actions?: Snippet<[{ id: string; name: string }]>;
		onopen: (id: string) => void;
		// Shows New folder control. Should throw if the folder not created.
		oncreatefolder?: (name: string, parent_id: string | null) => Promise<unknown>;
        onrenamefolder?: (folderId: string, parent_id: string | null) => void;
        ondeletefolder?: (folderId: string) => void;
        onrenamefile?: (id: string, name: string) => void;
        ondeletefile?: (id: string, name: string) => void;
		rootLabel?: string;
		per_page?: number;
		emptyMessage?: string;
	} = $props();

	let search = $state('');
	let page = $state(1);

	let folderById = $derived(new Map(folders.map((folder) => [folder.id, folder])));

	// Root -> current folder.
	let path = $derived.by(() => {
		const chain: FolderSummary[] = [];
		let current = folder_id ? folderById.get(folder_id) : undefined;
		while (current && !chain.includes(current)) {
			chain.unshift(current);
			current = current.parent_id ? folderById.get(current.parent_id) : undefined;
		}
		return chain;
	});

	// Viewed folder vanished -> go back to the root.
	$effect(() => {
		if (folder_id !== null && !folderById.has(folder_id)) folder_id = null;
	});

	// Direct children per folder id for item counts.
	let childCounts = $derived.by(() => {
		const counts: Record<string, number> = {};
		const parents = [...folders.map((f) => f.parent_id), ...files.map((f) => f.folder_id)];
		for (const parent of parents) if (parent) counts[parent] = (counts[parent] ?? 0) + 1;
		return counts;
	});

	const matches = (name: string) => name.toLowerCase().includes(search.toLowerCase());

	let levelFolders = $derived(folders.filter((f) => f.parent_id === folder_id));
	let levelFiles = $derived(files.filter((f) => (f.folder_id ?? null) === folder_id));

	// Folders first, then items, pagination for both.
	type Entry =
		| { kind: 'folder'; key: string; folder: FolderSummary }
		| { kind: 'file'; key: string; file: LibraryItem };
	let entries = $derived<Entry[]>([
		...levelFolders
			.filter((folder) => matches(folder.name))
			.map((folder) => ({ kind: 'folder' as const, key: `folder:${folder.id}`, folder })),
		...levelFiles
			.filter((file) => matches(file.name))
			.map((file) => ({ kind: 'file' as const, key: `file:${file.id}`, file }))
	]);
	let page_items = $derived(entries.slice((page - 1) * per_page, page * per_page));

	$effect(() => {
		const lastPage = Math.max(1, Math.ceil(entries.length / per_page));
		if (page > lastPage) page = lastPage;
	});

	function openFolder(id: string | null) {
		folder_id = id;
		page = 1;
		search = '';
		cancelNewFolder();
	}

	// New folder form.
	let creating = $state(false);
	let newFolderName = $state('');
	let newFolderError = $state('');
	let submitting = $state(false);

	function startNewFolder() {
		creating = true;
		newFolderName = '';
		newFolderError = '';
	}

	function cancelNewFolder() {
		creating = false;
		newFolderName = '';
		newFolderError = '';
	}

	async function submitNewFolder() {
		const name = newFolderName.trim();
		if (!name || submitting || !oncreatefolder) return;
		if (levelFolders.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
			newFolderError = `A folder named "${name}" already exists here.`;
			return;
		}

		submitting = true;
		newFolderError = '';
		try {
			await oncreatefolder(name, folder_id);
			cancelNewFolder();
		} catch (e) {
			newFolderError = e instanceof Error && e.message ? e.message : 'Could not create the folder.';
		} finally {
			submitting = false;
		}
	}
</script>

<div class="flex min-w-0 flex-col gap-3">
	<Breadcrumb.Root>
		<Breadcrumb.List>
			<Breadcrumb.Item>
				{#if path.length === 0}
					<Breadcrumb.Page>{rootLabel}</Breadcrumb.Page>
				{:else}
					{@render crumb(null, rootLabel)}
				{/if}
			</Breadcrumb.Item>
			{#each path as folder, i (folder.id)}
				<Breadcrumb.Separator />
				<Breadcrumb.Item class="min-w-0">
					{#if i === path.length - 1}
						<Breadcrumb.Page class="max-w-48 truncate">{folder.name}</Breadcrumb.Page>
					{:else}
						{@render crumb(folder.id, folder.name)}
					{/if}
				</Breadcrumb.Item>
			{/each}
		</Breadcrumb.List>
	</Breadcrumb.Root>

	<Field.Field orientation="horizontal">
		<Input type="search" placeholder="Search..." bind:value={search} oninput={() => (page = 1)} />
		{#if oncreatefolder}
			<Button
				variant="outline"
				class="shrink-0 max-sm:min-h-11"
				onclick={startNewFolder}
				disabled={creating}
			>
				<FolderPlus />
				<span class="max-sm:sr-only">New folder</span>
			</Button>
		{/if}
	</Field.Field>

	{#if creating}
		<form
			class="flex flex-col gap-1"
			onsubmit={(event) => {
				event.preventDefault();
				void submitNewFolder();
			}}
		>
			<div class="flex min-w-0 items-center gap-2">
				<Input
					bind:value={newFolderName}
					placeholder="Folder name"
					aria-label="New folder name"
					aria-invalid={newFolderError ? true : undefined}
					maxlength={MAX_FOLDER_NAME_LENGTH}
					autocomplete="off"
					autofocus
					oninput={() => (newFolderError = '')}
					onkeydown={(event) => {
						// Keep Escape from also closing a surrounding dialog.
						if (event.key === 'Escape') {
							event.preventDefault();
							event.stopPropagation();
							cancelNewFolder();
						}
					}}
				/>
				<Button type="submit" class="shrink-0" disabled={!newFolderName.trim() || submitting}>
					Create
				</Button>
				<Button type="button" variant="ghost" class="shrink-0" onclick={cancelNewFolder}>
					Cancel
				</Button>
			</div>
			{#if newFolderError}
				<p class="text-sm text-destructive" role="alert">{newFolderError}</p>
			{/if}
		</form>
	{/if}

	{#if files.length === 0 && folders.length === 0}
		<p class="text-sm text-muted-foreground">{emptyMessage}</p>
	{:else if entries.length === 0}
		<p class="text-sm text-muted-foreground">
			{search ? 'No matching items.' : 'This folder is empty.'}
		</p>
	{:else}
		<ul class="flex min-w-0 flex-col gap-2">
			{#each page_items as entry (entry.key)}
				{#if entry.kind === 'folder'}
                    
                    <LibraryFolder
                        folder={entry.folder}
                        count={childCounts[entry.folder.id] ?? 0}
                        onopen={() => openFolder(entry.folder.id)}
                        ondeletefolder={ondeletefolder && (() => ondeletefolder(entry.folder.id))}
                        onrenamefolder={onrenamefolder && (() => onrenamefolder(entry.folder.id, entry.folder.parent_id))}
                    />
				{:else}
					{@const file = entry.file}
					<LibraryFile
						{file}
						selected={file.id === selected_id}
						onopen={() => onopen(file.id)}
						onpreview={onpreview ? () => onpreview(file.id) : undefined}
						publishHref={publishHref?.(file.id)}
                        onrename={onrenamefile && (() => onrenamefile(file.id, file.name))}
                        ondelete={ondeletefile && (() => ondeletefile(file.id, file.name))}
					>
						{@render actions?.(file)}
					</LibraryFile>
				{/if}
			{/each}
		</ul>
	{/if}

	{#if entries.length > per_page}
		<Pagination.Root count={entries.length} perPage={per_page} bind:page>
			{#snippet children({ pages, currentPage })}
				<Pagination.Content class="flex-wrap">
					<Pagination.Item>
						<Pagination.Previous />
					</Pagination.Item>
					{#each pages as page (page.key)}
						{#if page.type === 'ellipsis'}
							<Pagination.Item>
								<Pagination.Ellipsis />
							</Pagination.Item>
						{:else}
							<Pagination.Item>
								<Pagination.Link {page} isActive={currentPage === page.value}>
									{page.value}
								</Pagination.Link>
							</Pagination.Item>
						{/if}
					{/each}
					<Pagination.Item>
						<Pagination.Next />
					</Pagination.Item>
				</Pagination.Content>
			{/snippet}
		</Pagination.Root>
	{/if}
</div>

{#snippet crumb(id: string | null, name: string)}
	<Breadcrumb.Link>
		{#snippet child({ props })}
			<button
				type="button"
				class="{props.class} max-w-48 cursor-pointer truncate"
				onclick={() => openFolder(id)}
			>
				{name}
			</button>
		{/snippet}
	</Breadcrumb.Link>
{/snippet}
