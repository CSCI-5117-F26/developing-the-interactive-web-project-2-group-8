<script lang="ts">
	import type { ClassValue } from 'svelte/elements';
	import CodeMirrorEditor from './codemirror/CodeMirrorEditor.svelte';
	import Separator from './ui/separator/separator.svelte';
	import DynamicTabBar from './DynamicTabBar/DynamicTabBar.svelte';
	import { IData } from '#lib/dataTypes/IData.ts';

	import {
		Content,
		Group,
		Label,
		Separator as ContextMenuSeparator,
		Item
	} from '#lib/components/ui/context-menu/index.ts';
	import { Save, SavePen, SquarePen, Trash, Upload, X } from '@lucide/svelte';
	import { TestStringDataConsumer } from '#lib/dataTypes/TestStringDataConsumer.svelte.ts';
	import { onMount } from 'svelte';

	type TokenViewerProps = {
		regexInput: RegExp;
		class?: ClassValue;
	};
	let { regexInput = $bindable(new RegExp('')), ...props }: TokenViewerProps = $props();

	onMount(() => {
		if (TestStringDataConsumer._data.length === 0) {
			var n = TestStringDataConsumer.create('Input');
			TestStringDataConsumer.activate(n.uuid, '');
		} else {
			TestStringDataConsumer.reactivate();
		}

		// TestStringDataConsumer.reactivate();
	});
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

<div class="flex h-screen flex-col flex-nowrap p-3">
	<DynamicTabBar consumer={() => TestStringDataConsumer} {ContextMenuItems}></DynamicTabBar>
	<Separator class="my-1"></Separator>
	<CodeMirrorEditor bind:regexInput></CodeMirrorEditor>
</div>

<style>
</style>
