<script lang="ts">
    import { renameFolder } from '#lib/libraryFolders.ts';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { invalidateAll } from '$app/navigation';

	let { open = $bindable(false), 
        folderId = $bindable(), 
        type = $bindable(), 
        parentId = $bindable()} = $props();

	let draft = $state('');
	let pending = $state(false);
	let errorMessage = $state('');

	// $effect(() => {
	// 	if (open) {
	// 		draft = untrack(() => $session.data?.user?.name ?? '');
	// 		errorMessage = '';
	// 	}
	// });

	async function rename(event: SubmitEvent) {
		event.preventDefault();
		const name = draft.trim();
		if (pending || !name) return;

		pending = true;
		errorMessage = '';
		const fallbackMessage = 'Could not change file name. Please try again.';
        
		try {
            await renameFolder(type, folderId, draft, parentId)
            open = false
            await invalidateAll()
		} catch (error) {
            if (error instanceof Error) {
                errorMessage = error.message
            } else {
                errorMessage = fallbackMessage
            }
		} finally {
			pending = false;
            
		}
	}
</script>

<AlertDialog.Root bind:open>
	<AlertDialog.Content escapeKeydownBehavior={pending ? 'ignore' : 'close'}>
		<AlertDialog.Header>
			<AlertDialog.Title>Change file name</AlertDialog.Title>
			<!-- <AlertDialog.Description
				>Your updated name will appear in the account menu.</AlertDialog.Description
			> -->
		</AlertDialog.Header>
		<form class="grid min-w-0 gap-4" onsubmit={rename}>
			<div class="grid min-w-0 gap-2">
				<label for="account-name" class="text-sm font-medium">New file name</label>
				<InputGroup.Root class="min-w-0 max-sm:min-h-11">
					<InputGroup.Input
						id="account-name"
						bind:value={draft}
						autocomplete="off"
						maxlength={120}
						disabled={pending}
						required
						autofocus
					/>
					<InputGroup.Addon align="inline-end">
						<span>{draft.length}/120</span>
					</InputGroup.Addon>
				</InputGroup.Root>
				{#if errorMessage}
					<p class="text-sm wrap-anywhere text-destructive">{errorMessage}</p>
				{/if}
			</div>
			<AlertDialog.Footer>
				<AlertDialog.Cancel type="button" disabled={pending} class="max-sm:min-h-11"
					>Cancel</AlertDialog.Cancel
				>
				<Button
					type="submit"
					variant="secondary"
					disabled={pending || !draft.trim()}
					class="border-border max-sm:min-h-11"
				>
					{pending ? 'Renaming...' : 'Rename'}
				</Button>
			</AlertDialog.Footer>
		</form>
	</AlertDialog.Content>
</AlertDialog.Root>
