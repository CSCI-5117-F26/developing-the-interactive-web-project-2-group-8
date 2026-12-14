<script lang="ts">
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import type { IData, IDataConsumer } from '#lib/dataTypes/IDataConsumer.svelte.ts';

	type SaveAsPopupProps = {
		consumer: () => IDataConsumer<IData>;
	};

	let { consumer }: SaveAsPopupProps = $props();

	let draft = $state('');

	$effect(() => {
		if (consumer().popupState.saveAs) draft = `${consumer().popupTarget?.name ?? ''} (copy)`;
	});

	function save() {
		const trimmedName = draft.trim();
		if (!trimmedName) return;

		consumer().confirmSaveAs(trimmedName);
	}

	function handleOpenChange(isOpen: boolean) {
		if (!isOpen) consumer().closeAllPopups();
	}
</script>

<AlertDialog.Root open={consumer().popupState.saveAs} onOpenChange={handleOpenChange}>
	<AlertDialog.Content class="p-3">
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
