<script lang="ts">
	import * as Blockly from 'blockly/core';

	import { BlocklyEditor, Toolbox } from '#lib/components/blockly/index.ts';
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
	import type { Snippet } from 'svelte';
	import { Save, SavePen, SquarePen, Trash, Upload, X } from '@lucide/svelte';

	type RegexBlockProps = {
		codeOutput: string;
		workspace: Blockly.WorkspaceSvg;
		class?: ClassValue;
	};
	let {
		codeOutput = $bindable('//'),
		workspace = $bindable(),
		...props
	}: RegexBlockProps = $props();

	import { onMount } from 'svelte';
	import Input from './ui/input/input.svelte';
	import { Button } from './ui/button';
	import { ClipboardCopy } from '@lucide/svelte';
	import ButtonGroup from './ui/button-group/button-group.svelte';

	import { toast } from 'svelte-sonner';
	import type { ClassValue } from 'svelte/elements';
	import { BlocklyDataConsumer } from '#lib/dataTypes/BlocklyDataConsumer.svelte.ts';
	import { IData } from '#lib/dataTypes/IData.ts';
	import { IDataConsumer } from '#lib/dataTypes/IDataConsumer.svelte.ts';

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
			BlocklyDataConsumer.reactivate(workspace);
		}
	});

	let options: Blockly.BlocklyOptions = {
		toolbox: Toolbox
	};

	let consumer = () => BlocklyDataConsumer;
</script>

{#snippet ContextMenuItems({
	// consumer,
	item
}: {
	// consumer: () => typeof IDataConsumer<IData,any>;
	item: IData;
})}
	<Group>
		<Label>{item.name}</Label>
		<Separator />
		<Item onclick={() => consumer().rename(item.uuid)}><SquarePen />Rename</Item>
		<Item onclick={() => consumer().close(item.uuid)}><X />Close</Item>
	</Group>
	<Separator />
	<Group>
		<Item onclick={() => consumer().save(item.uuid)}><Save />Save</Item>
		<Item onclick={() => consumer().saveAs(item.uuid)}><SavePen />Save As</Item>
		<Item onclick={() => consumer().export(item.uuid)}><Upload />Export</Item>
		<Separator />
		<!-- TODO: Only make this appear when the item is saved on the backend -->
		<Item onclick={() => consumer().delete(item.uuid)} variant="destructive"><Trash />Delete</Item>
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
