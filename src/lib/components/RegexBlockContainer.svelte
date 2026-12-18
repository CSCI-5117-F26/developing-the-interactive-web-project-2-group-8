<script lang="ts">
	import * as Blockly from 'blockly/core';

	import { BlocklyEditor, Toolbox } from '#lib/components/blockly/index.ts';
	import { workspaceToRegexParts } from './blockly/BlockGenerator';
	import {
		corvusExportLanguages,
		createRegexSnippet,
		type RegexExportLanguage
	} from './blockly/RegexSnippet';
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
	import { Save, SavePen, SquarePen, Trash, Upload, X } from '@lucide/svelte';
	import AuthGate from '#lib/components/Login/AuthGate.svelte';

	type RegexBlockProps = {
		codeOutput: string;
		workspace?: Blockly.WorkspaceSvg;
		class?: ClassValue;
		localOnly?: boolean;
		// Tab Bar actions
		actions?: Snippet;
	};
	let {
		codeOutput = $bindable('//'),
		workspace = $bindable(),
		actions,
		localOnly = false,
		...props
	}: RegexBlockProps = $props();

	import { onDestroy, onMount, type Snippet } from 'svelte';
	import Input from './ui/input/input.svelte';
	import { Button } from './ui/button';
	import * as Sheet from './ui/sheet/index.ts';
	import { ClipboardCopy } from '@lucide/svelte';
	import ButtonGroup from './ui/button-group/button-group.svelte';

	import { toast } from 'svelte-sonner';
	import type { ClassValue } from 'svelte/elements';
	import { BlocklyDataConsumer } from '#lib/dataTypes/BlocklyDataConsumer.svelte.ts';
	import { IData, IDataConsumer } from '#lib/dataTypes/IDataConsumer.svelte.ts';

	const copyToastOptions = { position: 'top-center' } as const;

	async function copyRegexText() {
		try {
			await navigator.clipboard.writeText(codeOutput);
			toast.success('Regex copied to clipboard.', copyToastOptions);
		} catch {
			toast.error('Could not copy the regex to the clipboard.', copyToastOptions);
		}
	}

	let exportLanguage = $state<RegexExportLanguage>('JavaScript');
	let exportOpen = $state(false);

	async function copyRegexCode() {
		const language = exportLanguage;
		if (!workspace) {
			toast.error('The Blockly workspace is still loading.', copyToastOptions);
			return;
		}

		let snippet: string;
		try {
			const { pattern, flags } = workspaceToRegexParts(workspace);
			snippet = createRegexSnippet(pattern, flags, language);
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : `Could not generate ${language}.`,
				copyToastOptions
			);
			return;
		}

		try {
			await navigator.clipboard.writeText(snippet);
			exportOpen = false;
			toast.success(`${language} copied to clipboard.`, copyToastOptions);
		} catch {
			toast.error(`Could not copy ${language} to the clipboard.`, copyToastOptions);
		}
	}

	let exportLanguage = $state<RegexExportLanguage>('JavaScript');

	async function copyRegex() {
		const language = exportLanguage;
		if (!workspace) {
			toast.error('The Blockly workspace is still loading.');
			return;
		}

		let snippet: string;
		try {
			const { pattern, flags } = workspaceToRegexParts(workspace);
			snippet = createRegexSnippet(pattern, flags, language);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : `Could not generate ${language}.`);
			return;
		}

		try {
			await navigator.clipboard.writeText(snippet);
			toast.success(`${language} copied to clipboard.`);
		} catch {
			toast.error(`Could not copy ${language} to the clipboard.`);
		}
	}

	// Loads the active tab (possibly one the library just opened) into this editor.
	onMount(() => {
		if (!localOnly && workspace) BlocklyDataConsumer.initializeWorkspace(workspace);
	});

	// BlocklyEditor already detaches before disposing the workspace; this is a harmless no-op then.
	onDestroy(() => {
		if (!localOnly) BlocklyDataConsumer.detachWorkspace();
	});

	let options: Blockly.BlocklyOptions = {
		toolbox: Toolbox
	};

	let consumer = () => BlocklyDataConsumer;

	let gate = $state<AuthGate>();
</script>

{#if !localOnly}
	<AuthGate bind:this={gate} />
{/if}

{#snippet ContextMenuItems({
	// consumer,
	item
}: {
	item: IData;
})}
	<Group>
		<Label>{item.name}</Label>
		<Separator />
		<Item onclick={() => consumer().rename(item.uuid)}><SquarePen />Rename</Item>
		<Item onclick={() => consumer().close(item.uuid)}><X />Close</Item>
	</Group>
	<Separator />
	<Group>
		<Item onclick={() => gate?.run(() => consumer().save(item.uuid))}><Save />Save</Item>
		<Item onclick={() => gate?.run(() => consumer().saveAs(item.uuid))}><SavePen />Save As</Item>
		<Item onSelect={() => consumer().export(item.uuid)}><Upload />Export Workspace</Item>
		<Separator />
		<!-- TODO: Only make this appear when the item is saved on the backend -->
		<Item onclick={() => gate?.run(() => consumer().delete(item.uuid))} variant="destructive"
			><Trash />Delete</Item
		>
	</Group>
{/snippet}

<div class="flex h-full min-w-0 flex-col flex-nowrap p-3">
	{#if !localOnly}
		<DynamicTabBar consumer={() => BlocklyDataConsumer} {ContextMenuItems}></DynamicTabBar>
		<Separator class="my-1"></Separator>
	{/if}

	<BlocklyEditor {options} {localOnly} bind:codeOutput bind:workspace></BlocklyEditor>

	<Separator class="my-1"></Separator>

<<<<<<< HEAD
	<Sheet.Root bind:open={exportOpen}>
		<div class="flex shrink-0 items-center gap-2">
			<ButtonGroup class="min-w-0 flex-1">
				<Input
					readonly
					title="Generated regex"
					value={codeOutput}
					class="border-(--editor-control-edge) bg-card font-mono text-card-foreground max-md:h-11 dark:bg-card"
				/>
				<Button
					variant="outline"
					size="icon"
					title="Copy regex"
					class="border-(--editor-control-edge) bg-card text-card-foreground max-md:h-11 max-md:w-auto max-md:px-2.5 dark:border-(--editor-control-edge) dark:bg-card"
					onclick={copyRegexText}
				>
					<ClipboardCopy class="hidden md:block" />
					<span class="md:hidden">Copy</span>
				</Button>
			</ButtonGroup>
			<Sheet.Trigger>
				{#snippet child({ props })}
					<Button
						{...props}
						variant="outline"
						class="border-(--editor-control-edge) max-md:min-h-11">Export</Button
					>
				{/snippet}
			</Sheet.Trigger>
		</div>

		<Sheet.Content
			side="bottom"
			showCloseButton={false}
			class="max-h-dvh overflow-y-auto md:mx-auto md:max-w-md md:rounded-t-lg md:border-x"
		>
			<Sheet.Header class="pb-0">
				<Sheet.Title>Export regex</Sheet.Title>
				<Sheet.Description>Copy a code snippet for the selected language.</Sheet.Description>
			</Sheet.Header>
			<div class="grid gap-3 px-4 pb-4">
				<div class="flex min-w-0 flex-col gap-1 text-sm">
					<label for="export-language">Export language</label>
					<select
						id="export-language"
						bind:value={exportLanguage}
						class="h-11 cursor-pointer rounded border border-(--editor-control-edge) bg-background px-2 text-base text-foreground focus-visible:ring-2 focus-visible:ring-ring"
					>
						<option value="JavaScript">JavaScript</option>
						<optgroup label="Corvus">
							{#each corvusExportLanguages as language (language)}
								<option value={language}>{language}</option>
							{/each}
						</optgroup>
					</select>
				</div>
				<div class="grid grid-cols-2 gap-2">
					<Sheet.Close>
						{#snippet child({ props })}
							<Button {...props} variant="outline" class="min-h-11">Cancel</Button>
						{/snippet}
					</Sheet.Close>
					<Button variant="secondary" class="min-h-11 border border-input" onclick={copyRegexCode}
						>Copy code</Button
					>
				</div>
			</div>
		</Sheet.Content>
	</Sheet.Root>
<<<<<<< HEAD

	<div class="mt-2 hidden flex-wrap items-end gap-2 md:flex">
		{@render languagePicker('h-8')}
		<Button variant="outline" size="sm" onclick={copyRegexCode}>Copy code</Button>
=======
	<ButtonGroup class="w-full">
		<Input disabled id="input-button-group" placeholder="..." bind:value={codeOutput} />
		<Button variant="outline" size="icon" onclick={copyToClip}><ClipboardCopy /></Button>
	</ButtonGroup>
	<div class="mt-2 flex flex-wrap items-end gap-2">
		<label class="flex min-w-0 flex-col gap-1 text-sm">
			Export language
			<select
				bind:value={exportLanguage}
				class="h-8 rounded border border-input bg-background px-2"
			>
				<option value="JavaScript">JavaScript</option>
				<optgroup label="Corvus">
					{#each corvusExportLanguages as language (language)}
						<option value={language}>{language}</option>
					{/each}
				</optgroup>
			</select>
		</label>
		<Button variant="outline" size="sm" onclick={copyRegex}>Copy code</Button>
>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
	</div>
=======
>>>>>>> 575cb58 (more ui polish for both mobile and desktop)
</div>

<style>
</style>
