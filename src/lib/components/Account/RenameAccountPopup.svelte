<script lang="ts">
	import { resolve } from '$app/paths';
	import { untrack } from 'svelte';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';

	let { open = $bindable(false), session } = $props();

	let draft = $state('');
	let pending = $state(false);
	let errorMessage = $state('');

	$effect(() => {
		if (open) {
			draft = untrack(() => $session.data?.user?.name ?? '');
			errorMessage = '';
		}
	});

	async function rename(event: SubmitEvent) {
		event.preventDefault();
		const name = draft.trim();
		if (pending || !name) return;

		pending = true;
		errorMessage = '';
		const fallbackMessage = 'Could not change your name. Please try again.';
		try {
			const response = await fetch(resolve('/api/account'), {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name, edit: 'name' })
			});
			if (response.ok) {
				await $session.refetch();
				open = false;
				return;
			}
			const { message } = await response.json();
			errorMessage = typeof message === 'string' && message ? message : fallbackMessage;
		} catch {
			errorMessage = fallbackMessage;
		} finally {
			pending = false;
		}
	}
</script>

<AlertDialog.Root bind:open>
	<AlertDialog.Content escapeKeydownBehavior={pending ? 'ignore' : 'close'}>
		<AlertDialog.Header>
			<AlertDialog.Title>Change account name</AlertDialog.Title>
			<AlertDialog.Description
				>Your updated name will appear in the account menu.</AlertDialog.Description
			>
		</AlertDialog.Header>
		<form class="grid min-w-0 gap-4" onsubmit={rename}>
			<div class="grid min-w-0 gap-2">
				<label for="account-name" class="text-sm font-medium">Account name</label>
				<InputGroup.Root class="min-w-0 max-sm:min-h-11">
					<InputGroup.Input
						id="account-name"
						bind:value={draft}
						autocomplete="off"
						maxlength={200}
						disabled={pending}
						required
						autofocus
					/>
					<InputGroup.Addon align="inline-end">
						<span>{draft.length}/200</span>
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
