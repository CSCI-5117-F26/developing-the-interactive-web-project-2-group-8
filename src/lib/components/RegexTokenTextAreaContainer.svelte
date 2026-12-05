<script lang="ts">
	import type { ClassValue } from 'svelte/elements';
	import CodeMirrorEditor from './codemirror/CodeMirrorEditor.svelte';
	import Separator from './ui/separator/separator.svelte';
	import DynamicTabBar from './DynamicTabBar/DynamicTabBar.svelte';

	import {
		Content,
		Group,
		Label,
		Separator as ContextMenuSeparator,
		Item
	} from '#lib/components/ui/context-menu/index.ts';
	import { Save, SavePen, SquarePen, Trash, Upload, X } from '@lucide/svelte';
	import { TestStringDataConsumer } from '#lib/dataTypes/TestStringDataConsumer.svelte.ts';
	import { onMount, type SvelteComponent } from 'svelte';
	import type { EditorView } from '@codemirror/view';
	import { IData } from '#lib/dataTypes/IDataConsumer.svelte.ts';

	var codeMirrorEditor: CodeMirrorEditor;

	type TokenViewerProps = {
		regexInput: RegExp;
		class?: ClassValue;
		value: string;
	};
	let {
		value = $bindable(''),
		regexInput = $bindable(new RegExp('')),
		...props
	}: TokenViewerProps = $props();

	onMount(() => {
		TestStringDataConsumer.workspace = codeMirrorEditor;

		if (TestStringDataConsumer.isEmpty()) {
			var n = TestStringDataConsumer.create();

			// TestStringDataConsumer.activate(n.uuid);
		} else {
			// TestStringDataConsumer.reactivate();
		}
	});

	let consumer = () => TestStringDataConsumer;
</script>

{#snippet ContextMenuItems({ item }: { item: IData })}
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

<div class="flex h-screen flex-col flex-nowrap p-3">
	<DynamicTabBar consumer={() => TestStringDataConsumer} {ContextMenuItems}></DynamicTabBar>
	<Separator class="my-1"></Separator>
	<CodeMirrorEditor bind:this={codeMirrorEditor} bind:regexInput></CodeMirrorEditor>
</div>

<style>
</style>
