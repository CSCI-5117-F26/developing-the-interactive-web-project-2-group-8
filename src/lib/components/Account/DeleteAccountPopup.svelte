<script lang="ts">
<<<<<<< HEAD
	import { resolve } from '$app/paths';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import Input from '#lib/components/ui/input/input.svelte';
	import { clearBrowserThemesForAccount } from '#lib/themes.ts';

	let { open = $bindable(false), session } = $props();

	let password = $state('');
	let deletePublicRegexes = $state(false);
	let pending = $state(false);
	let errorMessage = $state('');

	function resetOnClose(isOpen: boolean) {
		if (!isOpen) {
			password = '';
			deletePublicRegexes = false;
			errorMessage = '';
		}
	}

	async function deleteAccount(event: SubmitEvent) {
		event.preventDefault();
		if (pending || !password) return;

		pending = true;
		errorMessage = '';
		const accountId = $session.data.user.id;

		const fallbackMessage = 'Could not delete your account. Please try again.';
		try {
			const response = await fetch(resolve('/api/account'), {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ password, deletePublicRegexes })
			});

			if (response.ok) {
				clearBrowserThemesForAccount(accountId);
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
=======
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';

	let { open = $bindable(false), session } = $props();

	let draft = $state('');

	async function delete_account() {
		const response = await fetch('/api/account', {
			method: 'DELETE',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ password: draft })
		});
		if (response.ok) {
			// Changes to reflect new name, may need to check
			await $session.refetch();
			open = false;
		} else {
			const { message } = await response.json();
			alert(message);
		}
	}
</script>

<AlertDialog.Root bind:open>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title style="color:var(--destructive)"
				>Account Will Be Deleted Forever</AlertDialog.Title
			>
>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
			<AlertDialog.Description>
				This permanently deletes your account and your private saved regexes, test strings, and
				pipelines. By default, your published regexes and blocks stay in Explore without a link to
				your account.
			</AlertDialog.Description>
		</AlertDialog.Header>
<<<<<<< HEAD

		<form class="grid gap-4" onsubmit={deleteAccount}>
			<label
				class="flex min-h-11 cursor-pointer items-start gap-2 rounded-md border border-input bg-background p-3 text-sm"
			>
				<input
					type="checkbox"
					class="mt-0.5 size-4 shrink-0 accent-foreground"
					bind:checked={deletePublicRegexes}
					disabled={pending}
				/>
				Also permanently delete my published regexes and blocks from Explore
			</label>
			<div class="grid min-w-0 gap-2">
				<label for="delete-account-password" class="text-sm font-medium wrap-anywhere">
					Password for {$session.data.user.name}
				</label>
				<Input
					id="delete-account-password"
					class="max-sm:min-h-11"
					bind:value={password}
					autocomplete="current-password"
					maxlength={200}
					type="password"
					required
					disabled={pending}
				/>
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
					variant="destructive"
					disabled={pending || !password}
					class="max-sm:min-h-11"
				>
					{pending ? 'Deleting...' : 'Delete Account'}
				</Button>
			</AlertDialog.Footer>
		</form>
=======
		<div class="min-w-0 items-center gap-1">
			<InputGroup.Root class="min-w-0 flex-1">
				<InputGroup.Input
					bind:value={draft}
					autocomplete="off"
					maxlength={200}
					type="password"
					autofocus
				/>
				<!-- Maybe make a visibilty toggle -->
				<!-- <InputGroup.Addon align="inline-end">
					<span>{draft.length}/200</span>
				</InputGroup.Addon> -->
			</InputGroup.Root>
			<AlertDialog.Action
				class="shrink-0 whitespace-nowrap"
				onclick={delete_account}
				disabled={!draft.trim()}
				style="color:var(--destructive)"
			>
				Delete
			</AlertDialog.Action>
			<AlertDialog.Cancel class="shrink-0 whitespace-nowrap">Cancel</AlertDialog.Cancel>
		</div>
>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
	</AlertDialog.Content>
</AlertDialog.Root>
