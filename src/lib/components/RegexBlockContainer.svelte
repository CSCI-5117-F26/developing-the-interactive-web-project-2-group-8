<script lang="ts">
	import * as Blockly from 'blockly/core';

	import { TokyoNightTheme, BlocklyEditor, Toolbox } from '#lib/components/blockly';
	import Separator from './ui/separator/separator.svelte';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.ts';

	import DynamicTabBar from './DynamicTabBar/DynamicTabBar.svelte';
	import {
		Content,
		Group,
		Label,
		Separator as ContextMenuSeparator,
		Item
	} from '#lib/components/ui/context-menu/index.ts';
	import { Save, SavePen, SquarePen, Trash, Upload, X } from '@lucide/svelte';
	import AuthGate from '#lib/components/Login/AuthGate.svelte';

	type RegexBlockProps = {
		codeOutput: string;
		workspace: Blockly.WorkspaceSvg;
		class?: ClassValue;
		// Tab Bar actions
		actions?: Snippet;
	};
	let {
		codeOutput = $bindable('//'),
		workspace = $bindable(),
		actions,
		...props
	}: RegexBlockProps = $props();

	import { onMount, type Snippet } from 'svelte';
	import Input from './ui/input/input.svelte';
	import { Button } from './ui/button';
	import { ClipboardCopy } from '@lucide/svelte';
	import ButtonGroup from './ui/button-group/button-group.svelte';

	import { toast } from 'svelte-sonner';
	import type { ClassValue } from 'svelte/elements';
	import { BlocklyDataConsumer } from '#lib/dataTypes/BlocklyDataConsumer.svelte.ts';
	import { IData, IDataConsumer } from '#lib/dataTypes/IDataConsumer.svelte.ts';

	let options: Blockly.BlocklyOptions = {
		trashcan: true,
		toolbox: Toolbox,
		// plugins: Plugins,
		theme: TokyoNightTheme,
		// renderer: 'regex_renderer',
		grid: {
			colour: '#55587a',
			spacing: 15,
			snap: true,
			length: 1
		}
	};

	let copyToClip = async () => {
		await navigator.clipboard.writeText(codeOutput);
		toast('Copied to Clipboard!');
	};

	onMount(() => {
		BlocklyDataConsumer.workspace = workspace;

		if (BlocklyDataConsumer._data.length === 0) {
			var n = BlocklyDataConsumer.create('Workspace');
			BlocklyDataConsumer.activate(n.uuid);
		} else {
			// BlocklyDataConsumer.reactivate(workspace);
		}
	});

	let options: Blockly.BlocklyOptions = {
		toolbox: Toolbox
	};

	let consumer = () => BlocklyDataConsumer;

	let saving = $state(false);

	async function save() {
		saving = true;
		try {
			const response = await fetch('/match', {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ expression: codeOutput })
			});
			if (!response.ok) {
				const { message } = await response.json().catch(() => ({}));
				toast.error(message ?? 'Could not save your regex.');
				return;
			}
			toast.success('Regex saved!');
		} catch {
			toast.error('Could not reach the server.');
		} finally {
			saving = false;
		}
	}

	let gate: AuthGate;
</script>

<AuthGate bind:this={gate} />

{#snippet ContextMenuItems({
	// consumer,
	item
}: {
	item: IData;
})}
	<Group>
		<Label>{item.name}</Label>
		<Separator />
		<Item onclick={() => gate.run(() => consumer().rename(item.uuid))}><SquarePen />Rename</Item>
		<Item onclick={() => consumer().close(item.uuid)}><X />Close</Item>
	</Group>
	<Separator />
	<Group>
		<Item onclick={() => gate.run(() => consumer().save(item.uuid))}><Save />Save</Item>
		<Item onclick={() => gate.run(() => consumer().saveAs(item.uuid))}><SavePen />Save As</Item>
		<Item onclick={() => gate.run(() => consumer().export(item.uuid))}><Upload />Export</Item>
		<Separator />
		<!-- TODO: Only make this appear when the item is saved on the backend -->
		<Item onclick={() => gate.run(() => consumer().delete(item.uuid))} variant="destructive"
			><Trash />Delete</Item
		>
	</Group>
{/snippet}

<div class="flex h-full min-w-0 flex-col flex-nowrap p-3">
	<DynamicTabBar consumer={() => BlocklyDataConsumer} {ContextMenuItems}></DynamicTabBar>
	<Separator class="my-1"></Separator>

	<BlocklyEditor {options} bind:codeOutput bind:workspace></BlocklyEditor>

	<Separator class="my-1"></Separator>

	<ButtonGroup class="w-full">
		<Input disabled id="input-button-group" placeholder="..." bind:value={codeOutput} />
		<Button variant="outline" size="icon" onclick={copyToClip}><ClipboardCopy /></Button>
	</ButtonGroup>
</div>

<style>
</style>
