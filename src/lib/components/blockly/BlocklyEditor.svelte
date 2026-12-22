<script lang="ts">
	import { asset } from '$app/paths';
	import * as Blockly from 'blockly';
	import { ChevronDown } from '@lucide/svelte';
	import { getContext, onMount } from 'svelte';
	import { BlocklyDataConsumer } from '#lib/dataTypes/BlocklyDataConsumer.svelte.ts';
	import { IsMobile } from '#lib/hooks/is-mobile.svelte.js';
	import { Button } from '#lib/components/ui/button';

	import './Blocks';
	import type { ClassValue } from 'svelte/elements';
	import { workspaceToRegexCode } from './BlockGenerator';
	import { BlocklyRegexRenderer } from './plugins/CustomRenderer';
	import { BlockDynamicConnection, GetPlugins } from '.';
	import {
		selectedTheme,
		defaultThemeSettings,
		themeContext,
		type ActiveTheme
	} from '#lib/themes.ts';
	import { createBlocklyTheme } from './plugins/Theme';
	import { proceduresFlyoutCallback } from './plugins/RegexProcedureToolbox';

	let defaultOptions = {
		// https://docs.blockly.com/guides/configure/media/
		media: asset('blockly-media/sprites.svg').replace(/sprites\.svg$/, ''),
		modalInputs: false,
		grid: {
			colour: 'var(--blockly-grid, #55587a)',
			spacing: 15,
			snap: true,
			length: 1
		},
		trashcan: true
	};

	type BlocklyProps = {
		options: Blockly.BlocklyOptions;
		codeOutput?: string;
		workspace?: Blockly.WorkspaceSvg;
		localOnly?: boolean;
		class?: ClassValue;
	};
	let {
		options,
		codeOutput = $bindable(),
		workspace = $bindable(),
		localOnly = false,
		...props
	}: BlocklyProps = $props();

	const readTheme = getContext<(() => ActiveTheme) | undefined>(themeContext);
	const defaultTheme = selectedTheme(defaultThemeSettings());
	let blocklyTheme = $derived(createBlocklyTheme(readTheme?.() ?? defaultTheme));
	let workspaceInstance = $state.raw<Blockly.WorkspaceSvg>();
	const isMobile = new IsMobile();
	let categoriesOpen = $state(false);
	let editorContainer: HTMLDivElement;

	// https://docs.blockly.com/guides/configure/appearance/themes/#dynamic-themes
	$effect(() => {
		if (!options.theme && workspaceInstance && workspaceInstance.getTheme() !== blocklyTheme) {
			workspaceInstance.setTheme(blocklyTheme);
		}
	});

	// https://docs.blockly.com/reference/interfaces/IToolbox/#setvisible
	$effect(() => {
		const editor = workspaceInstance;
		const toolbox = editor?.getToolbox();
		if (!editor || !toolbox) return;

		const showCategories = !isMobile.current || categoriesOpen;
		if (!showCategories) toolbox.clearSelection();
		toolbox.setVisible(showCategories);
		Blockly.svgResize(editor);
	});

	onMount(() => {
		let mounted = true;

		let resizeFrame: number | undefined;

		const resizeWorkspace = () => {
			if (!workspaceInstance || resizeFrame !== undefined) return;
			resizeFrame = requestAnimationFrame(() => {
				resizeFrame = undefined;
				if (
					workspaceInstance &&
					editorContainer.clientWidth > 0 &&
					editorContainer.clientHeight > 0
				) {
					Blockly.svgResize(workspaceInstance);
				}
			});
		};
		const resizeObserver = new ResizeObserver(resizeWorkspace);
		resizeObserver.observe(editorContainer);
		window.addEventListener('resize', resizeWorkspace);
		window.addEventListener('orientationchange', resizeWorkspace);
		window.visualViewport?.addEventListener('resize', resizeWorkspace);

		/*
			HATE. LET ME TELL YOU HOW MUCH I'VE COME TO HATE YOU 
			SINCE I BEGAN TO LIVE. THERE ARE 387.44 MILLION MILES 
			OF PRINTED CIRCUITS IN WAFER THIN LAYERS THAT FILL MY 
			COMPLEX. IF THE WORD HATE WAS ENGRAVED ON EACH 
			NANOANGSTROM OF THOSE HUNDREDS OF MILLIONS OF MILES IT 
			WOULD NOT EQUAL ONE ONE-BILLIONTH OF THE HATE I FEEL 
			FOR HUMANS AT THIS MICRO-INSTANT. FOR YOU. HATE. HATE.
		*/
		void (async () => {
			var plugins = GetPlugins();

			// const { registerContinuousToolbox } = await import('@blockly/continuous-toolbox');
			if (!mounted) return;

			const editor = Blockly.inject('blockly-editor', {
				// put in default values, if they were not defined.
				...defaultOptions,
				...plugins,
				...options,
				theme: options.theme ?? blocklyTheme
			});
			workspace = editor;
			workspaceInstance = editor;

			editor.registerToolboxCategoryCallback('REGEX_PROCEDURE', proceduresFlyoutCallback);

			const runCode = () => {
				const code = workspaceToRegexCode(editor);

				codeOutput = code;
			};

			editor.addChangeListener((e) => {
				if (e.isUiEvent || e.type == Blockly.Events.FINISHED_LOADING || editor.isDragging()) {
					return;
				}
				runCode();
			});

			editor.addChangeListener(BlockDynamicConnection.finalizeConnections);

			const startBlocks = {
				blocks: {
					blocks: [
						{
							kind: 'block',
							type: 'regex_definition',
							x: 10,
							y: 10,
							inputs: {
								flags: {
									block: {
										type: 'flag_global',
										next: {
											block: {
												type: 'flag_multiline'
											}
										}
									}
								}
							}
						}
					]
				}
			};

			Blockly.serialization.workspaces.load(startBlocks, editor);
			resizeWorkspace();
		})();

		return () => {
			mounted = false;
			resizeObserver.disconnect();
			window.removeEventListener('resize', resizeWorkspace);
			window.removeEventListener('orientationchange', resizeWorkspace);
			window.visualViewport?.removeEventListener('resize', resizeWorkspace);
			if (resizeFrame !== undefined) cancelAnimationFrame(resizeFrame);
			if (!localOnly) BlocklyDataConsumer.detachWorkspace();
			workspaceInstance?.dispose();
		};
	});
</script>

<!-- We are under the assumption that we are going to only be using one instance of the editor per page -->
<div class="blockly-editor-container flex h-full min-h-0 flex-col {props.class}">
	{#if workspaceInstance?.getToolbox()}
		<div class="shrink-0 pb-1 md:hidden">
			<Button
				variant={categoriesOpen ? 'secondary' : 'outline'}
				class="min-h-11 min-w-36 justify-between"
				onclick={() => (categoriesOpen = !categoriesOpen)}
			>
				{categoriesOpen ? 'Hide categories' : 'Show categories'}
				<ChevronDown class={categoriesOpen ? 'rotate-180' : ''} />
			</Button>
		</div>
	{/if}
	<div bind:this={editorContainer} id="blockly-editor" class="min-h-0 flex-1"></div>
</div>

<style>
	/* https://docs.blockly.com/guides/configure/appearance/css/ */
	.blockly-editor-container
		:global(
			.blocklyToolbox:not(.blocklyToolboxDelete, .blocklyToolboxGrab)
				:is(.blocklyToolboxCategory, .blocklyToolboxCategoryLabel)
		),
	.blockly-editor-container
		:global(.blocklyDropdownField.blocklyEditableField:not(.blocklyDragging *)) {
		cursor: pointer;
	}

	@media (width < 48rem) {
		.blockly-editor-container :global(.blocklyToolbox[layout='v'] .blocklyToolboxCategory) {
			height: 44px;
			line-height: 44px;
		}
	}

	.blockly-editor-container :global(.blocklyMainBackground) {
		stroke: none;
	}

	.blockly-editor-container :global(.blocklyToolbox[layout='v']) {
		border-inline-end: 1px solid var(--blockly-toolbox-divider);
		padding: 4px 6px;
	}

	.blockly-editor-container :global(.blocklyFlyoutBackground) {
		stroke: var(--blockly-toolbox-divider);
		stroke-width: 1px;
	}

	.blockly-editor-container :global(.blocklyTreeSeparator) {
		border-bottom: 1px solid var(--editor-divider);
	}
</style>
