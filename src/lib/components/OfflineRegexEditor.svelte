<script lang="ts">
	import { beforeNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import * as Blockly from 'blockly';
	import { onDestroy, onMount, untrack } from 'svelte';
	import { toast } from 'svelte-sonner';
	import RegexToolEditor, { type RegexModifier } from '#lib/components/RegexToolEditor.svelte';
	import { Button } from '#lib/components/ui/button';
	import { canReachMatch } from '#lib/matchConnection.ts';
	import {
		parseScratchDraft,
		scratchDraftKey,
		scratchTransferKey,
		toolRoutes,
		type RegexTool,
		type WorkspaceState
	} from '#lib/dataTypes/OfflineRegexDraft.ts';
	// https://svelte.dev/docs/svelte/svelte-reactivity-window#online
	import { online } from 'svelte/reactivity/window';

	let {
		tool,
		modifier
	}: {
		tool: RegexTool;
		modifier?: RegexModifier;
	} = $props();

	let workspace = $state.raw<Blockly.WorkspaceSvg>();
	let blocks = $state.raw<WorkspaceState>();
	let testText = $state('');
	let template = $state('');
	let ready = $state(false);
	let connecting = $state(false);
	let storedBlocks: WorkspaceState | undefined;
	let lastSnapshot = '';
	let saveFailed = false;
	let disposed = false;

	function draftJson(state: WorkspaceState, testText: string, template: string) {
		return JSON.stringify({ blocks: state, testText, template });
	}

	onMount(() => {
		try {
			const stored = localStorage.getItem(scratchDraftKey(tool));
			if (stored !== null) {
				const draft = parseScratchDraft(stored);
				storedBlocks = draft.blocks;
				testText = draft.testText;
				template = draft.template;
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
		lastSnapshot = draftJson(blocks, testText, template);
	}

	function saveDraft(state: WorkspaceState, text: string, template: string) {
		const draft = draftJson(state, text, template);
		if (draft === lastSnapshot) return;

		// https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
		try {
			localStorage.setItem(scratchDraftKey(tool), draft);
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
			if (
				event.isUiEvent ||
				event.type === Blockly.Events.FINISHED_LOADING ||
				editor.isDragging()
			) {
				return;
			}
			blocks = Blockly.serialization.workspaces.save(editor);
		};
		editor.addChangeListener(updateBlocks);
		return () => editor.removeChangeListener(updateBlocks);
	});

	$effect(() => {
		if (blocks) saveDraft(blocks, testText, template);
	});

	function saveBeforeLeaving() {
		if (workspace && blocks) {
			saveDraft(Blockly.serialization.workspaces.save(workspace), testText, template);
		}
	}

	// https://svelte.dev/docs/kit/$app-navigation#beforeNavigate
	beforeNavigate(saveBeforeLeaving);

	async function continueOnline() {
		if (!workspace || !blocks || connecting) return;

		connecting = true;
		const reachable = await canReachMatch();
		if (disposed) return;
		connecting = false;
		if (!reachable) {
			toast.error(`Could not reach online ${tool}. You can keep editing here and try again.`);
			return;
		}
		if (!workspace) return;

		// https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage
		try {
			const currentBlocks = Blockly.serialization.workspaces.save(workspace);
			sessionStorage.setItem(
				scratchTransferKey(tool),
				draftJson(currentBlocks, testText, template)
			);
		} catch {
			toast.error(`Could not prepare the scratch workspace to open in ${tool}.`);
			return;
		}
		window.location.assign(resolve(toolRoutes[tool]));
	}
</script>

<svelte:window onpagehide={saveBeforeLeaving} />

<div class="flex h-full min-h-0 flex-col">
	<header class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
		<div>
			<h1 class="font-semibold">{tool} offline</h1>
			<p class="text-sm text-muted-foreground">
				This scratch workspace saves automatically in this browser.
			</p>
		</div>
		{#if online.current}
			<Button variant="outline" disabled={!blocks || connecting} onclick={continueOnline}>
				{connecting ? 'Connecting...' : `Continue in ${tool}`}
			</Button>
		{/if}
	</header>
	<div class="flex min-h-0 flex-1 flex-col">
		{#if ready}
			<RegexToolEditor localOnly {modifier} bind:workspace bind:testText bind:template />
		{/if}
	</div>
</div>
