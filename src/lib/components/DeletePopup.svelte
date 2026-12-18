<script lang="ts">
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import type { IData, IDataConsumer } from '#lib/dataTypes/IDataConsumer.svelte.ts';

	type DeletePopupProps = {
		consumer: () => IDataConsumer<IData>;
		description?: string;
		ondeleted?: () => void | Promise<void>;
	};

	let { consumer, description, ondeleted }: DeletePopupProps = $props();

	// Kept while the dialog animates closed (closing clears popupTarget).
	let name = $state('');
	let detail = $state('');

	$effect(() => {
		if (consumer().popupState.delete) {
			name = consumer().popupTarget?.name ?? '';
			detail = description ?? '';
		}
	});

	function handleOpenChange(isOpen: boolean) {
		if (!isOpen) consumer().closeAllPopups();
	}

	async function confirm() {
		if (await consumer().confirmDelete()) await ondeleted?.();
	}
</script>

<AlertDialog.Root open={consumer().popupState.delete} onOpenChange={handleOpenChange}>
	<AlertDialog.Content class="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto">
		<AlertDialog.Header>
			<AlertDialog.Title class="wrap-anywhere">Delete "{name}"?</AlertDialog.Title>
			<AlertDialog.Description>
				This action is permanent.
				{detail}
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action variant="destructive" onclick={confirm}>Delete</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
