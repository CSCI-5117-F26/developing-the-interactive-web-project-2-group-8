<script lang="ts">
	import type { ClassValue } from 'svelte/elements';
	import CodeMirrorEditor from './codemirror/CodeMirrorEditor.svelte';
	import ScrollArea from './ui/scroll-area/scroll-area.svelte';
	import Separator from './ui/separator/separator.svelte';

	type TokenViewerProps = {
		regexInput: RegExp;
		class?: ClassValue;
	};
	let { regexInput = $bindable(new RegExp('')), ...props }: TokenViewerProps = $props();
</script>

<div class="flex h-screen flex-col flex-nowrap p-3">
	<p>tab bar ting</p>
	<Separator class="my-1"></Separator>
	<CodeMirrorEditor bind:regexInput></CodeMirrorEditor>
</div>

<style>
</style>
