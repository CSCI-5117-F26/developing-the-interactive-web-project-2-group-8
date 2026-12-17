<script lang="ts">
	import { resolve } from '$app/paths';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import Input from '#lib/components/ui/input/input.svelte';

	let { open = $bindable(false), session } = $props();

	let password = $state('');
	let pending = $state(false);
	let errorMessage = $state('');

	function resetOnClose(isOpen: boolean) {
		if (!isOpen) {
			password = '';
			errorMessage = '';
		}
	}

	async function deleteAccount(event: SubmitEvent) {
		event.preventDefault();
		if (pending || !password.trim()) return;

		pending = true;
		errorMessage = '';

		const fallbackMessage = 'Could not delete your account. Please try again.';
		try {
			const response = await fetch('/api/account', {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ password })
			});

			if (response.ok) {
				window.location.replace(resolve('/'));
				return;
			}

			const { message } = await response.json();
			errorMessage = typeof message === 'string' && message ? message : fallbackMessage;
		} catch {
			errorMessage = fallbackMessage;
		}
		pending = false;
	}
</script>

<!-- https://bits-ui.com/docs/components/alert-dialog -->
<AlertDialog.Root bind:open onOpenChange={resetOnClose}>
	<AlertDialog.Content escapeKeydownBehavior={pending ? 'ignore' : 'close'}>
		<AlertDialog.Header>
			<AlertDialog.Title>Delete your account?</AlertDialog.Title>
			<AlertDialog.Description>
				This permanently deletes your account and your private saved regexes, test strings, and
				pipelines.
			</AlertDialog.Description>
		</AlertDialog.Header>

		<form class="grid gap-4" onsubmit={deleteAccount}>
			<div class="grid gap-2">
				<label for="delete-account-password">Password for {$session.data.user.name}</label>
				<Input
					id="delete-account-password"
					bind:value={password}
					autocomplete="current-password"
					maxlength={200}
					type="password"
					required
					disabled={pending}
				/>
				{#if errorMessage}
					<p class="text-sm text-destructive">{errorMessage}</p>
				{/if}
			</div>

			<AlertDialog.Footer>
				<AlertDialog.Cancel type="button" disabled={pending}>Cancel</AlertDialog.Cancel>
				<Button type="submit" variant="destructive" disabled={pending || !password.trim()}>
					{pending ? 'Deleting...' : 'Delete Account'}
				</Button>
			</AlertDialog.Footer>
		</form>
	</AlertDialog.Content>
</AlertDialog.Root>
