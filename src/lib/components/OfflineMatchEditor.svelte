<script lang="ts">
	import { resolve } from '$app/paths';
	import * as Blockly from 'blockly';
	import { onDestroy, onMount, untrack } from 'svelte';
	import { toast } from 'svelte-sonner';
	import MatchEditor from '#lib/components/MatchEditor.svelte';
	import { Button } from '#lib/components/ui/button';
	import { canReachMatch } from '#lib/matchConnection.ts';
	import {
		parseScratchDraft,
		scratchDraftKey,
		scratchTransferKey,
		type WorkspaceState
	} from '#lib/dataTypes/OfflineMatchDraft.ts';
	// https://svelte.dev/docs/svelte/svelte-reactivity-window#online
	import { online } from 'svelte/reactivity/window';

	let workspace = $state.raw<Blockly.WorkspaceSvg>();
	let blocks = $state.raw<WorkspaceState>();
	let testText = $state('');
	let ready = $state(false);
	let connecting = $state(false);
	let storedBlocks: WorkspaceState | undefined;
	let lastSnapshot = '';
	let saveFailed = false;
	let disposed = false;

	function draftJson(state: WorkspaceState, text: string) {
		return JSON.stringify({ blocks: state, testText: text });
	}

	onMount(() => {
		try {
			const stored = localStorage.getItem(scratchDraftKey);
			if (stored !== null) {
				const draft = parseScratchDraft(stored);
				storedBlocks = draft.blocks;
				testText = draft.testText;
			}
		} catch {
			toast.error('Could not restore the scratch workspace.');
		}
		ready = true;
	});

	onDestroy(() => {
		disposed = true;
	});

	function restoreDraft(editor: Blockly.WorkspaceSvg) {
		// https://docs.blockly.com/guides/get-started/save-and-load/
		const startingBlocks = Blockly.serialization.workspaces.save(editor);
		if (storedBlocks) {
			try {
				Blockly.serialization.workspaces.load(storedBlocks, editor);
			} catch {
				Blockly.serialization.workspaces.load(startingBlocks, editor);
				toast.error('Could not restore the scratch workspace blocks.');
			}
		}
		blocks = Blockly.serialization.workspaces.save(editor);
		lastSnapshot = draftJson(blocks, testText);
	}

	function saveDraft(state: WorkspaceState, text: string) {
		const draft = draftJson(state, text);
		if (draft === lastSnapshot) return;

		// https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
		try {
			localStorage.setItem(scratchDraftKey, draft);
			lastSnapshot = draft;
			saveFailed = false;
		} catch {
			if (!saveFailed) toast.error('Could not save the scratch workspace in this browser.');
			saveFailed = true;
		}
	}

	$effect(() => {
		const editor = workspace;
		if (!editor) return;

		// https://svelte.dev/docs/svelte/svelte#untrack
		untrack(() => restoreDraft(editor));

		// https://docs.blockly.com/reference/classes/Workspace/#addchangelistener
		const updateBlocks = (event: Blockly.Events.Abstract) => {
			if (event.isUiEvent || event.type === Blockly.Events.FINISHED_LOADING || editor.isDragging()) {
				return;
			}
			blocks = Blockly.serialization.workspaces.save(editor);
		};
		editor.addChangeListener(updateBlocks);
		return () => editor.removeChangeListener(updateBlocks);
	});

	$effect(() => {
		if (blocks) saveDraft(blocks, testText);
	});

	function saveBeforeLeaving() {
		if (workspace && blocks) {
			saveDraft(Blockly.serialization.workspaces.save(workspace), testText);
		}
	}

	async function continueInMatch() {
		if (!workspace || !blocks || connecting) return;

		connecting = true;
		const reachable = await canReachMatch();
		if (disposed) return;
		connecting = false;
		if (!reachable) {
			toast.error('Could not reach online Match. You can keep editing here and try again.');
			return;
		}
		if (!workspace) return;

		// https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage
		try {
			const currentBlocks = Blockly.serialization.workspaces.save(workspace);
			sessionStorage.setItem(scratchTransferKey, draftJson(currentBlocks, testText));
		} catch {
			toast.error('Could not prepare the scratch workspace to open in Match.');
			return;
		}
		window.location.assign(resolve('/match'));
	}
</script>

<svelte:window onpagehide={saveBeforeLeaving} />

<div class="flex h-full min-h-0 flex-col">
	<header class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
		<div>
			<h1 class="font-semibold">Match offline</h1>
			<p class="text-sm text-muted-foreground">
				This scratch workspace saves automatically in this browser.
			</p>
		</div>
		{#if online.current}
			<Button variant="outline" disabled={!blocks || connecting} onclick={continueInMatch}>
				{connecting ? 'Connecting…' : 'Continue in Match'}
			</Button>
		{/if}
	</header>
	<div class="flex min-h-0 flex-1 flex-col">
		{#if ready}
			<MatchEditor localOnly bind:workspace bind:testText />
		{/if}
	</div>
</div>
