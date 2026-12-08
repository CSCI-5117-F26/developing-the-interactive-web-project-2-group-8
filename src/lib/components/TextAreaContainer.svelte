<script lang="ts">
	import type { ClassValue } from 'svelte/elements';
	import CodeMirrorEditor from './codemirror/CodeMirrorEditor.svelte';
	import Separator from './ui/separator/separator.svelte';
	import DynamicTabBar from './DynamicTabBar/DynamicTabBar.svelte';
	import ButtonGroup from './ui/button-group/button-group.svelte';
	import Input from './ui/input/input.svelte';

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
	import Textarea from './ui/textarea/textarea.svelte';

	var codeMirrorEditor: CodeMirrorEditor;

	type TokenViewerProps = {
		value: string;
		modifier: (item: string, mod: string) => string;
		// regexInput?: RegExp;
		class?: ClassValue;
	};
	let {
		modifier,
		// regexInput = $bindable(new RegExp('')),
		value = $bindable(''),
		...props
	}: TokenViewerProps = $props();

	let mod = $state('');

	let out = $derived.by(() => {
		return modifier(value, mod);
	});
</script>

<div class="flex h-screen flex-col flex-nowrap p-3">
	<ButtonGroup class="w-full">
		<Input
			autocorrect={'off'}
			autocomplete={'off'}
			id="input-button-group"
			placeholder="..."
			bind:value={mod}
		/>
		<!-- <Button variant="outline" size="icon" onclick={copyToClip}><ClipboardCopy /></Button> -->
	</ButtonGroup>
	<Separator class="my-1"></Separator>

	<!-- <Textarea bind:value={textInput}></Textarea> -->
	<CodeMirrorEditor bind:this={codeMirrorEditor} bind:value={out}></CodeMirrorEditor>
</div>

<style>
</style>
