<script lang="ts">
	import * as Blockly from 'blockly/core';

	import {
		TokyoNightTheme,
		BlocklyEditor,
		Toolbox,
		Plugins
	} from '#lib/components/blockly/index.ts';
	import Separator from './ui/separator/separator.svelte';
	import DynamicTabBar from './DynamicTabBar/DynamicTabBar.svelte';

	type RegexBlockProps = {
		codeOutput: string;
		workspace: Blockly.WorkspaceSvg;
		class?: ClassValue;
	};
	let {
		codeOutput = $bindable('//'),
		workspace = $bindable(),
		...props
	}: RegexBlockProps = $props();

	import { onMount } from 'svelte';
	import Input from './ui/input/input.svelte';
	import Field from './ui/field/field.svelte';
	import { Button } from './ui/button';
	import { ClipboardCopy } from '@lucide/svelte';
	import ButtonGroup from './ui/button-group/button-group.svelte';
	import TooltipTrigger from './ui/tooltip/tooltip-trigger.svelte';
	import TooltipContent from './ui/tooltip/tooltip-content.svelte';

	import { toast } from 'svelte-sonner';
	import type { ClassValue } from 'svelte/elements';
	import { BlocklyWorkspaceData } from '#lib/dataTypes/BlocklyWorkspaceData.ts';
	import { IDataConsumer } from '#lib/dataTypes/IDataConsumer.svelte.ts';
	import { BlocklyDataConsumer } from '#lib/dataTypes/BlocklyDataConsumer.svelte.ts';

	let copyToClip = async () => {
		await navigator.clipboard.writeText(codeOutput);
		toast('Copied to Clipboard!');
	};

	onMount(() => {
		var n = BlocklyDataConsumer.create('Workspace');
		BlocklyDataConsumer.activate(n.uuid, workspace);
	});

	let options: Blockly.BlocklyOptions = {
		toolbox: Toolbox
	};
</script>

<div class="flex h-full min-w-0 flex-col flex-nowrap p-3">
	<DynamicTabBar consumer={() => BlocklyDataConsumer}></DynamicTabBar>
	<Separator class="my-1"></Separator>

	<BlocklyEditor {options} bind:codeOutput bind:workspace></BlocklyEditor>

	<Separator class="my-1"></Separator>

	<ButtonGroup class="w-full">
		<Input disabled id="input-button-group" placeholder="..." bind:value={codeOutput} />
		<Button variant="outline" size="icon" onclick={copyToClip}><ClipboardCopy /></Button>
	</ButtonGroup>
</div>

<style>
</style>
