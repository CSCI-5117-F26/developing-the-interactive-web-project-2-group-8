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
<<<<<<< HEAD
		nodebounce?: boolean;
=======
		readonly?: boolean;
>>>>>>> 1a45f4e (Input > Settings > Output)
		class?: ClassValue;
	};
	let {
		value = $bindable(''),
		regexInput = $bindable(),
<<<<<<< HEAD
		nodebounce = false,
=======
		readonly = false,
>>>>>>> 1a45f4e (Input > Settings > Output)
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
		if (!regexInput || regexInput.source === '(?:)') {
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
			position: 'relative',
			isolation: 'isolate'
		},
		'.cm-selectionBackground': {
			backgroundColor: 'var(--editor-selection)'
		},
		'&.cm-focused .cm-selectionBackground': {
			backgroundColor: 'var(--editor-selection)'
		},
		'.cm-content ::selection': {
			backgroundColor: 'var(--editor-selection)'
		},
		'.cm-cursor, .cm-dropCursor': {
			borderLeftColor: 'var(--editor-cursor, #d0d0d0)'
		},
		'.cm-panels': {
			backgroundColor: 'var(--card)',
			color: 'var(--foreground)'
		},
		'.cm-panels-top, .cm-panels-bottom': {
			borderColor: 'var(--border)'
		},
		'.cm-panel.cm-search': {
			padding: '4px 2rem 4px 6px'
		},
		'.cm-panel.cm-search .cm-textfield, .cm-panel.cm-search .cm-button': {
			background: 'var(--background)',
			border: '1px solid var(--editor-control-edge)',
			borderRadius: '4px',
			color: 'inherit',
			maxWidth: '100%'
		},
		'.cm-panel.cm-search :is(input, button):focus-visible': {
			outline: '2px solid var(--ring)',
			outlineOffset: '1px'
		},
		'.cm-searchMatch': {
			backgroundColor: 'var(--editor-selection)',
			outline: '1px solid var(--editor-control-edge)'
		},
		'.cm-searchMatch-selected': {
			outlineWidth: '2px'
		},
		'.cm-panel.cm-search button': {
			cursor: 'pointer'
		},
		'.cm-panel.cm-search [name=close]': {
			color: 'inherit',
			height: '1.75rem',
			width: '1.75rem'
		},
		'.cm-regex-empty-match': {
			borderLeft: '2px dotted var(--destructive)',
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
	class="min-h-0 flex-1 bg-(--code-editor-background) p-2"
	{extensions}
	{keybindings}
	{readonly}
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
	{nodebounce}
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
		scrollbar-color: var(--editor-scrollbar) var(--background);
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
		background-color: var(--editor-scrollbar);
		border: 2px solid var(--background);
		border-radius: 9999px;
	}

	:global(.cm-scroller::-webkit-scrollbar-thumb:hover) {
		background-color: var(--editor-scrollbar-hover);
	}

	:global(.cm-editor) {
		height: 100%;
		min-height: 0;
		overflow: hidden;
		max-height: 100%;
	}

	:global(.cm-status-bar) {
		background-color: var(--card);
		border-top: 1px solid var(--editor-divider);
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
