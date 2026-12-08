<script lang="ts">
	import type { ClassValue } from 'svelte/elements';
	import CodeMirror from 'svelte-codemirror-editor';
	import { insertNewline } from '@codemirror/commands';
	import { search } from '@codemirror/search';
	import { EditorView, type KeyBinding } from '@codemirror/view';
	import { type Extension, Text } from '@codemirror/state';
	import { viewEOL } from './EOLWidget';
	import { lineColPanel } from './LineColPanel';
	import { regexTokenHighlighter } from './RegexTokenHighlighter';
	import { showWhitespace } from './WhitespaceWidget';
	import type { SvelteComponent } from 'svelte';

	type RichRegexTokenViewer = {
		regexInput?: RegExp;
		value?: string;
		class?: ClassValue;
	};
	let {
		value = $bindable(''),
		regexInput = $bindable(),
		...props
	}: RichRegexTokenViewer = $props();

	export var codeMirror: SvelteComponent;

	// var value = $state('');
	let editorView: EditorView | undefined;

	export function getValue() {
		return editorView?.state.doc.toString() ?? value;
	}

	export function setValue(s: string) {
		value = s;

		if (!editorView) return;

		const currentValue = editorView.state.doc.toString();
		if (currentValue !== s) {
			editorView.dispatch({
				changes: { from: 0, to: editorView.state.doc.length, insert: s }
			});
		}
	}

	function onEditorReady(view: EditorView) {
		editorView = view;
		setValue(value);
	}

	let searchExtension: Extension = search();
	const keybindings: KeyBinding[] = [
		{ key: 'Enter', run: insertNewline },
		{ key: 'Shift-Enter', run: insertNewline }
	];
	let tokenHighlight = $derived.by(() => {
		if (!regexInput) {
			return {
				extension: [],
				error: null
			};
		}

		try {
			return {
				extension: regexTokenHighlighter(regexInput),
				error: null
			};
		} catch (error) {
			if (!(error instanceof SyntaxError)) {
				throw error;
			}

			return { extension: [], error: error.message };
		}
	});

	let editorTheme: Extension = EditorView.theme({
		'&': {
			position: 'relative'
		},
		'.cm-selectionBackground': {
			backgroundColor: 'rgba(61, 89, 161, 0.8)'
		},
		'&.cm-focused .cm-selectionBackground': {
			backgroundColor: 'rgba(61, 89, 161, 0.8)'
		},
		'.cm-content ::selection': {
			backgroundColor: 'rgba(61, 89, 161, 0.8)'
		},
		'.cm-cursor, .cm-dropCursor': {
			borderLeftColor: '#d0d0d0'
		},
		'.cm-regex-empty-match': {
			borderLeft: '2px dotted #f7768e',
			display: 'inline-block',
			height: '1.2em',
			marginLeft: '-1px',
			pointerEvents: 'none',
			verticalAlign: 'text-bottom',
			width: '0'
		}
	});
	let extensions: Extension[] = $derived([
		searchExtension,
		editorTheme,
		viewEOL,
		showWhitespace,
		lineColPanel,
		tokenHighlight.extension
	]);
</script>

<CodeMirror
	class="min-h-0 flex-1 rounded-2xl bg-primary p-2"
	{extensions}
	{keybindings}
	tabSize={4}
	lineWrapping={true}
	highlight={{
		activeLine: false,
		activeLineGutter: false,
		specialChars: true,
		selectionMatches: false
	}}
	lineNumbers={false}
	foldGutter={false}
	indentOnInput={false}
	bracketMatching={false}
	autocompletion={false}
	onready={onEditorReady}
	bind:this={codeMirror}
	bind:value
/>

{#if tokenHighlight.error}
	<p class="text-sm text-destructive" role="alert">
		Invalid regular expression: {tokenHighlight.error}
	</p>
{/if}

<style>
	:global(.cm-scroller) {
		flex: 1;
		height: auto;
		min-height: 0;
		overflow: auto !important;
		overscroll-behavior: none;
		scrollbar-color: #292b3f var(--background);
		scrollbar-width: thin;
	}

	:global(.cm-scroller::-webkit-scrollbar) {
		width: 10px;
		height: 10px;
	}

	:global(.cm-scroller::-webkit-scrollbar-track) {
		background: var(--background);
	}

	:global(.cm-scroller::-webkit-scrollbar-thumb) {
		background-color: #292b3f;
		border: 2px solid var(--background);
		border-radius: 9999px;
	}

	:global(.cm-scroller::-webkit-scrollbar-thumb:hover) {
		background-color: #494c6f;
	}

	:global(.cm-editor) {
		height: 100%;
		min-height: 0;
		overflow: hidden;
		max-height: 100%;
	}

	:global(.cm-status-bar) {
		background-color: var(--background);
		border-top: 1px solid var(--border);
		color: var(--foreground);
		font-size: 0.75rem;
		line-height: 1.5rem;
		padding: 0 0.75rem;
	}

	:global(.cm-space) {
		background-image: radial-gradient(circle, alpha(from var(--foreground) / 50%) 2px, #0000 2px);
		background-position-x: 1ch;
		background-position-y: 50%;
		background-repeat: repeat-x;
	}
</style>
