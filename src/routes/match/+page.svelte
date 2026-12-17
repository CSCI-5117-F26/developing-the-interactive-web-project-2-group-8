<script lang="ts">
	import { onDestroy, onMount, tick } from 'svelte';
	import { toast } from 'svelte-sonner';
	import MatchEditor from '#lib/components/MatchEditor.svelte';
	import OfflineMatchEditor from '#lib/components/OfflineMatchEditor.svelte';
	import { canReachMatch } from '#lib/matchConnection.ts';
	import { BlocklyDataConsumer } from '#lib/dataTypes/BlocklyDataConsumer.svelte.ts';
	import { TestStringDataConsumer } from '#lib/dataTypes/TestStringDataConsumer.svelte.ts';
	import { parseScratchDraft, scratchTransferKey } from '#lib/dataTypes/OfflineMatchDraft.ts';

	let ready = $state(false);
	let offline = $state(false);
	let disposed = false;

	onDestroy(() => {
		disposed = true;
	});

	onMount(async () => {
		const reachable = await canReachMatch();
		if (disposed) return;
		offline = !reachable;
		ready = true;
		if (offline) return;

		await tick();
		if (disposed) return;

		let pending: string | null;
		try {
			pending = sessionStorage.getItem(scratchTransferKey);
		} catch {
			return;
		}
		if (pending === null) return;

		const previousWorkspace = BlocklyDataConsumer.activeUUID;
		const previousInput = TestStringDataConsumer.activeUUID;
		let workspaceId: string | undefined;
		let inputId: string | undefined;

		try {
			sessionStorage.removeItem(scratchTransferKey);

			const draft = parseScratchDraft(pending);
			const workspace = BlocklyDataConsumer.create(
				'Scratch workspace',
				JSON.stringify(draft.blocks)
			);
			workspaceId = workspace.uuid;
			BlocklyDataConsumer.activate(workspaceId);

			const input = TestStringDataConsumer.create('Scratch test text', draft.testText);
			inputId = input.uuid;
			TestStringDataConsumer.activate(inputId);
			toast.success('Scratch workspace opened in unsaved tabs.');
		} catch {
			if (workspaceId) {
				BlocklyDataConsumer.close(workspaceId);
				if (previousWorkspace && BlocklyDataConsumer.activeUUID !== previousWorkspace) {
					BlocklyDataConsumer.activate(previousWorkspace);
				}
			}
			if (inputId) {
				TestStringDataConsumer.close(inputId);
				if (previousInput && TestStringDataConsumer.activeUUID !== previousInput) {
					TestStringDataConsumer.activate(previousInput);
				}
			}
			toast.error('Could not open the scratch workspace in Match.');
		}
	});
</script>

{#if ready}
	{#if offline}
		<div class="flex h-full min-h-0 flex-col md:h-dvh">
			<OfflineMatchEditor />
		</div>
	{:else}
		<MatchEditor />
	{/if}
{:else}
	<p class="p-3 text-sm text-muted-foreground">Opening Match…</p>
{/if}
