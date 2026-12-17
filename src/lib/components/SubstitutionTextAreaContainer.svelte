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
		template?: string;
		localOnly?: boolean;
		// regexInput?: RegExp;
		class?: ClassValue;
	};
	let {
		modifier,
		// regexInput = $bindable(new RegExp('')),
		value = $bindable(''),
		template = $bindable(''),
		localOnly = false,
		...props
	}: TokenViewerProps = $props();

	let out = $derived.by(() => {
		return modifier(value, template);
	});
</script>

<div
	class={[
		'flex flex-col flex-nowrap p-3',
		localOnly ? 'h-full min-h-0' : 'h-screen max-md:h-full max-md:min-h-0'
	]}
>
	<!-- TODO: would be REALLY nice if this could be blockly as well.
	https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace#specifying_a_string_as_the_replacement
	 -->
	<ButtonGroup class="w-full">
		<Input
			autocorrect={'off'}
			autocomplete={'off'}
			id="input-button-group"
			placeholder="..."
			bind:value={template}
		/>
	</ButtonGroup>
	<Separator class="my-1"></Separator>

	<!-- <Textarea bind:value={textInput}></Textarea> -->
	<CodeMirrorEditor bind:this={codeMirrorEditor} bind:value={out}></CodeMirrorEditor>
</div>

<style>
</style>
