<script lang="ts">
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import type { IData, IDataConsumer } from '#lib/dataTypes/IDataConsumer.svelte.ts';

	type RenamePopupProps = {
		consumer: () => IDataConsumer<IData>;
		onsaved?: () => void | Promise<void>;
	};

	let { consumer, onsaved }: RenamePopupProps = $props();

	let draft = $state('');

	$effect(() => {
		if (consumer().popupState.rename) draft = consumer().popupTarget?.name ?? '';
	});

	async function save() {
		const trimmedName = draft.trim();
		if (!trimmedName) return;

		if (await consumer().saveRename(trimmedName)) await onsaved?.();
	}

	function handleOpenChange(isOpen: boolean) {
		if (!isOpen) consumer().closeAllPopups();
	}
</script>

<AlertDialog.Root open={consumer().popupState.rename} onOpenChange={handleOpenChange}>
	<AlertDialog.Content class="p-3">
		<div class="flex min-w-0 items-center gap-1">
			<InputGroup.Root class="min-w-0 flex-1">
				<InputGroup.Input
					id="rename-tab-name"
					bind:value={draft}
					autocomplete="off"
					maxlength={120}
					autofocus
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
				Save
			</AlertDialog.Action>
			<AlertDialog.Cancel class="shrink-0 whitespace-nowrap">Cancel</AlertDialog.Cancel>
		</div>
	</AlertDialog.Content>
</AlertDialog.Root>
