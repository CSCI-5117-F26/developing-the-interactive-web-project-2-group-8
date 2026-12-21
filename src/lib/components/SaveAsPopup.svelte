<script lang="ts">
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import Library from '#lib/components/Library/Library.svelte';
	import type { IData, IDataConsumer } from '#lib/dataTypes/IDataConsumer.svelte.ts';
	import {
		createFolder,
		fetchLibrary,
		type FolderSummary,
		type LibraryItem
	} from '#lib/libraryFolders.ts';

	type SaveAsPopupProps = {
		consumer: () => IDataConsumer<IData>;
	};

	let { consumer }: SaveAsPopupProps = $props();

	let draft = $state('');

	// Library to pick dest folder. null = no load,  popup just name field and saves.
	let library = $state<{ files: LibraryItem[]; folders: FolderSummary[] } | null>(null);
	let loading = $state(false);
	let folder_id = $state<string | null>(null);
	let request = 0;

	$effect(() => {
		if (!consumer().popupState.saveAs) return;
		draft = consumer().suggestedSaveAsName();
		void loadLibrary();
	});

	async function loadLibrary() {
		const type = consumer().type;
		const current = ++request;
		library = null;
		folder_id = null;
		if (!type) return;

		loading = true;
		try {
			const result = await fetchLibrary(type);
			if (current === request) library = result;
		} catch {
			// Leave library null
		} finally {
			if (current === request) loading = false;
		}
	}

	async function addFolder(name: string, parentId: string | null) {
		const type = consumer().type;
		if (!type || !library) return;
		const folder = await createFolder(type, name, parentId);
		library.folders = [...library.folders, folder].sort((a, b) =>
			a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
		);
	}

	function save() {
		const trimmedName = draft.trim();
		if (!trimmedName) return;

		consumer().confirmSaveAs(trimmedName, folder_id);
	}

	function handleOpenChange(isOpen: boolean) {
		if (!isOpen) consumer().closeAllPopups();
	}
</script>

<AlertDialog.Root open={consumer().popupState.saveAs} onOpenChange={handleOpenChange}>
	<AlertDialog.Content
		class="max-h-[90dvh] gap-3 overflow-y-auto p-3 data-[size=default]:sm:max-w-xl"
	>
		<AlertDialog.Title class="text-base">Save As</AlertDialog.Title>
		{#if library}
			<Library
				files={library.files}
				folders={library.folders}
				bind:folder_id
				selected_id={null}
				per_page={6}
				oncreatefolder={addFolder}
				onopen={(id) => {
					// Like a file dialog -> picking an item reuses its name.
					const file = library?.files.find((f) => f.id === id);
					if (file) draft = file.name;
				}}
				emptyMessage="Nothing saved yet. Create a folder or save here."
			/>
		{:else if loading}
			<p class="text-sm text-muted-foreground">Loading library...</p>
		{/if}
		<div class="flex min-w-0 items-center gap-1">
			<InputGroup.Root class="min-w-0 flex-1">
				<InputGroup.Input
					id="save-as-tab-name"
					bind:value={draft}
					autocomplete="off"
					maxlength={120}
					autofocus
					aria-label="Name for the copy"
					onkeydown={(event) => {
						if (event.key === 'Enter' && draft.trim()) save();
					}}
				/>
				<InputGroup.Addon align="inline-end">
					<span>{draft.length}/120</span>
				</InputGroup.Addon>
			</InputGroup.Root>
			<AlertDialog.Action
				class="shrink-0 whitespace-nowrap"
				onclick={save}
				disabled={!draft.trim()}
			>
				Save As
			</AlertDialog.Action>
			<AlertDialog.Cancel class="shrink-0 whitespace-nowrap">Cancel</AlertDialog.Cancel>
		</div>
	</AlertDialog.Content>
</AlertDialog.Root>
