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
		workspace: Blockly.WorkspaceSvg;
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

	async function copyRegexText() {
		try {
			await navigator.clipboard.writeText(codeOutput);
			toast.success('Regex copied to clipboard.');
		} catch {
			toast.error('Could not copy the regex to the clipboard.');
		}
	}

	let exportLanguage = $state<RegexExportLanguage>('JavaScript');
	let exportOpen = $state(false);

	async function copyRegexCode() {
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
			exportOpen = false;
			toast.success(`${language} copied to clipboard.`);
		} catch {
			toast.error(`Could not copy ${language} to the clipboard.`);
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
		BlocklyDataConsumer.initializeWorkspace(workspace);
	});

	// BlocklyEditor already detaches before disposing the workspace; this is a harmless no-op then.
	onDestroy(() => {
		BlocklyDataConsumer.detachWorkspace();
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
		{#if !localOnly}
			<Item onclick={() => consumer().rename(item.uuid)}><SquarePen />Rename</Item>
		{/if}
		<Item onclick={() => consumer().close(item.uuid)}><X />Close</Item>
	</Group>
	<Separator />
	<Group>
		{#if !localOnly}
			<Item onclick={() => gate?.run(() => consumer().save(item.uuid))}><Save />Save</Item>
			<Item onclick={() => gate?.run(() => consumer().saveAs(item.uuid))}><SavePen />Save As</Item>
		{/if}
		<Item onSelect={() => consumer().export(item.uuid)}><Upload />Export Workspace</Item>
		{#if !localOnly}
			<Separator />
			<!-- TODO: Only make this appear when the item is saved on the backend -->
			<Item onclick={() => gate?.run(() => consumer().delete(item.uuid))} variant="destructive"
				><Trash />Delete</Item
			>
		{/if}
	</Group>
{/snippet}

{#snippet languagePicker(selectClass: string)}
	<label class="flex min-w-0 flex-col gap-1 text-sm">
		Export language
		<select
			bind:value={exportLanguage}
			class={['rounded border border-input bg-background px-2', selectClass]}
		>
			<option value="JavaScript">JavaScript</option>
			<optgroup label="Corvus">
				{#each corvusExportLanguages as language (language)}
					<option value={language}>{language}</option>
				{/each}
			</optgroup>
		</select>
	</label>
{/snippet}

<div class="flex h-full min-w-0 flex-col flex-nowrap p-3">
	<DynamicTabBar consumer={() => BlocklyDataConsumer} {ContextMenuItems}></DynamicTabBar>
	<Separator class="my-1"></Separator>

	<BlocklyEditor {options} bind:codeOutput bind:workspace></BlocklyEditor>

	<Separator class="my-1"></Separator>

<<<<<<< HEAD
	<Sheet.Root bind:open={exportOpen}>
		<div class="flex shrink-0 items-center gap-2">
			<ButtonGroup class="min-w-0 flex-1">
				<Input disabled id="input-button-group" bind:value={codeOutput} class="max-md:h-11" />
				<Button
					variant="outline"
					size="icon"
					title="Copy regex"
					class="max-md:h-11 max-md:w-auto max-md:px-2.5"
					onclick={copyRegexText}
				>
					<ClipboardCopy class="hidden md:block" />
					<span class="md:hidden">Copy</span>
				</Button>
			</ButtonGroup>
			<Sheet.Trigger>
				{#snippet child({ props })}
					<Button {...props} variant="outline" class="min-h-11 md:hidden">Export</Button>
				{/snippet}
			</Sheet.Trigger>
		</div>

		<Sheet.Content side="bottom" showCloseButton={false} class="max-h-dvh overflow-y-auto">
			<Sheet.Header class="pb-0">
				<Sheet.Title>Export regex</Sheet.Title>
				<Sheet.Description>Copy a code snippet for the selected language.</Sheet.Description>
			</Sheet.Header>
			<div class="grid gap-3 px-4 pb-4">
				{@render languagePicker('h-11 text-base')}
				<div class="grid grid-cols-2 gap-2">
					<Sheet.Close>
						{#snippet child({ props })}
							<Button {...props} variant="outline" class="min-h-11">Cancel</Button>
						{/snippet}
					</Sheet.Close>
					<Button class="min-h-11" onclick={copyRegexCode}>Copy code</Button>
				</div>
			</div>
		</Sheet.Content>
	</Sheet.Root>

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
</div>

<style>
</style>
