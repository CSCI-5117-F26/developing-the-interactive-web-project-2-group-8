<!--
  Wraps any action that needs a logged-in user (e.g. saving).

  Usage:
    <script>
      let gate: AuthGate;
      function save() { ... }
    </script>
    <AuthGate bind:this={gate} />
    <Button onclick={() => gate.run(save)}>Save</Button>

  - Logged in: the action runs immediately.
  - Logged out: the Login card opens as a pop-up. After a successful login it
    closes and the action runs. If the user cancels, the action is dropped.
-->
<script lang="ts">
	import { authClient } from '#lib/auth.client.ts';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import Login from './Login.svelte';

	type Action = () => unknown;

	const session = authClient.useSession();
	let open = $state(false);
	let completeSignIn = $state<(() => Promise<void>)>();

	// Run action if logged in, else run after login.
	export async function run(action: Action) {
		if ($session.isPending) await $session.refetch();
		if ($session.data?.user) {
			await action();
			return;
		}
		async function finish() {
			if (completeSignIn !== finish) return;
			completeSignIn = undefined;
			open = false;
			await action();
		}
		completeSignIn = finish;
		open = true;
	}

	function onOpenChange(isOpen: boolean) {
		if (!isOpen) completeSignIn = undefined;
	}
</script>

<AlertDialog.Root bind:open {onOpenChange}>
	<AlertDialog.Content class="bg-transparent p-0 ring-0 sm:max-w-md">
		<!-- The dialog needs a title for screen readers; the card shows its own visible one. -->
		<AlertDialog.Title class="sr-only">Log in to save</AlertDialog.Title>
		<Login class="w-full" onSuccess={completeSignIn}>
			{#snippet footer()}
			<AlertDialog.Cancel type="button">Cancel</AlertDialog.Cancel>
			{/snippet}
		</Login>
	</AlertDialog.Content>
</AlertDialog.Root>
