<script lang="ts">
	import type { ClassValue } from 'svelte/elements';
	import CodeMirrorEditor from './codemirror/CodeMirrorEditor.svelte';
	import Separator from './ui/separator/separator.svelte';
	import DynamicTabBar from './DynamicTabBar/DynamicTabBar.svelte';
	import AuthGate from '#lib/components/Login/AuthGate.svelte';

	import {
		Content,
		Group,
		Label,
		Separator as ContextMenuSeparator,
		Item
	} from '#lib/components/ui/context-menu/index.ts';
	import { Save, SavePen, SquarePen, Trash, Upload, X } from '@lucide/svelte';
	import { TestStringDataConsumer } from '#lib/dataTypes/TestStringDataConsumer.svelte.ts';
	import { onDestroy, onMount, type SvelteComponent } from 'svelte';
	import type { EditorView } from '@codemirror/view';
	import { IData } from '#lib/dataTypes/IDataConsumer.svelte.ts';

	var codeMirrorEditor: CodeMirrorEditor;

	type TokenViewerProps = {
		regexInput?: RegExp;
		value?: string;
		class?: ClassValue;
		localOnly?: boolean;
		compact?: boolean;
	};
	let {
		value = $bindable(''),
		regexInput = $bindable(new RegExp('')),
		localOnly = false,
		compact = false,
		...props
	}: TokenViewerProps = $props();

	onMount(() => {
		if (!localOnly) TestStringDataConsumer.initializeWorkspace(codeMirrorEditor);
	});

	onDestroy(() => {
		if (!localOnly) TestStringDataConsumer.detachWorkspace();
	});

	let consumer = () => TestStringDataConsumer;
	let gate = $state<AuthGate>();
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
		<Item onSelect={() => gate?.run(() => consumer().save(item.uuid))}><Save />Save</Item>
		<Item onSelect={() => gate?.run(() => consumer().saveAs(item.uuid))}><SavePen />Save As</Item>
		<Item onclick={() => consumer().export(item.uuid)}><Upload />Export</Item>
		<Separator />
		<!-- TODO: Only make this appear when the item is saved on the backend -->
		<Item onclick={() => consumer().delete(item.uuid)} variant="destructive"><Trash />Delete</Item>
	</Group>
{/snippet}

<div
	class={[
		'flex flex-col flex-nowrap',
		compact ? 'h-full min-h-0 p-2' : 'h-screen p-3',
		props.class
	]}
>
	{#if !localOnly}
		<AuthGate bind:this={gate} />
		<DynamicTabBar consumer={() => TestStringDataConsumer} {ContextMenuItems}></DynamicTabBar>
		<Separator class="my-1"></Separator>
	{/if}
	<CodeMirrorEditor
		bind:this={codeMirrorEditor}
		bind:regexInput
		bind:value
		nodebounce={localOnly}
	/>
</div>

<style>
</style>
