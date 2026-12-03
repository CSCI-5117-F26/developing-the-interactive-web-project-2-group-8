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
		intercept: () => void;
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
	import { IData } from '#lib/dataTypes/IData.ts';

	let copyToClip = async () => {
		await navigator.clipboard.writeText(codeOutput);
		toast('Copied to Clipboard!');
	};

	onMount(() => {
		if (BlocklyDataConsumer._data.length === 0) {
			var n = BlocklyDataConsumer.create('Workspace');
			BlocklyDataConsumer.activate(n.uuid, workspace);
		} else {
			BlocklyDataConsumer.reactivate(workspace);
		}
	});

	let options: Blockly.BlocklyOptions = {
		toolbox: Toolbox
	};
</script>

{#snippet ContextMenuItems({ item }: { item: IData })}
	<!-- <figure>
		<img src={image.src} alt={image.caption} width={image.width} height={image.height} />
		<figcaption>{image.caption}</figcaption>
	</figure> -->
	<Group>
		<Label>{item.name}</Label>
		<Separator />
		<Item><SquarePen />Rename</Item>
		<Item onclick={() => onClose(item.uuid)}><X />Close</Item>
	</Group>
	<Separator />
	<Group>
		<Item><Save />Save</Item>
		<Item><SavePen />Save As</Item>
		<Item><Upload />Export</Item>
		<Separator />
		<Item variant="destructive"><Trash />Delete</Item>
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
