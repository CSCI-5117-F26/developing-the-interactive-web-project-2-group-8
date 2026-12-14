<script lang="ts">
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import type { IData, IDataConsumer } from '#lib/dataTypes/IDataConsumer.svelte.ts';

	type DeletePopupProps = {
		consumer: () => IDataConsumer<IData>;
	};

	let { consumer }: DeletePopupProps = $props();

	// Kept while the dialog animates closed (closing clears popupTarget).
	let name = $state('');

	$effect(() => {
		if (consumer().popupState.delete) name = consumer().popupTarget?.name ?? '';
	});

	function handleOpenChange(isOpen: boolean) {
		if (!isOpen) consumer().closeAllPopups();
	}
</script>

<AlertDialog.Root open={consumer().popupState.delete} onOpenChange={handleOpenChange}>
	<AlertDialog.Content class="p-3">
		<div class="flex min-w-0 items-center gap-1">
			<AlertDialog.Title class="min-w-0 flex-1 truncate px-1 text-sm font-normal">
				Delete <span class="font-medium">"{name}"</span>? This cannot be undone.
			</AlertDialog.Title>
			<AlertDialog.Action
				class="shrink-0 whitespace-nowrap"
				variant="destructive"
				onclick={() => consumer().confirmDelete()}
			>
				Delete
			</AlertDialog.Action>
			<AlertDialog.Cancel class="shrink-0 whitespace-nowrap">Cancel</AlertDialog.Cancel>
		</div>
	</AlertDialog.Content>
</AlertDialog.Root>
