<script lang="ts">
	import * as ResizablePrimitive from 'paneforge';
	import { cn, type WithoutChildrenOrChild } from '#lib/utils.js';
	import { ChevronDown, ChevronUp } from '@lucide/svelte';

	type CollapsiblePane = Pick<ResizablePrimitive.PaneAPI, 'collapse' | 'expand' | 'isCollapsed'>;

	let {
		ref = $bindable(null),
		class: className,
		withHandle = false,
		collapseBeforePane,
		collapseAfterPane,
		onPaneToggle,
		...restProps
	}: WithoutChildrenOrChild<ResizablePrimitive.PaneResizerProps> & {
		withHandle?: boolean;
		collapseBeforePane?: CollapsiblePane;
		collapseAfterPane?: CollapsiblePane;
		onPaneToggle?: () => void;
	} = $props();

	function togglePane(pane: CollapsiblePane | undefined) {
		if (!pane) return;
		if (pane.isCollapsed()) pane.expand();
		else pane.collapse();
		requestAnimationFrame(() => onPaneToggle?.());
	}
</script>

<ResizablePrimitive.PaneResizer
	bind:ref
	data-slot="resizable-handle"
	class={cn(
		'relative flex w-px items-center justify-center bg-border after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:outline-hidden data-[direction=vertical]:h-px data-[direction=vertical]:w-full data-[direction=vertical]:after:left-0 data-[direction=vertical]:after:h-1 data-[direction=vertical]:after:w-full data-[direction=vertical]:after:translate-x-0 data-[direction=vertical]:after:-translate-y-1/2 data-[enabled=false]:cursor-not-allowed!',
		className
	)}
	{...restProps}
>
	{#if withHandle}
		<div
			class="horizontal-resize-grip z-10 flex h-6 w-1 shrink-0 rounded-lg bg-(--editor-control-edge)"
		></div>
	{/if}
	<div class="vertical-collapse-controls z-10 hidden items-center rounded-sm bg-background">
		{#if collapseBeforePane}
			<button
				type="button"
				class="flex h-6 w-6 cursor-pointer items-center justify-center rounded hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
				aria-label="Collapse or expand pane above"
				title="Collapse or expand pane above"
				onpointerdown={(event) => event.stopPropagation()}
				onclick={() => togglePane(collapseBeforePane)}
			>
				<ChevronUp class="h-4 w-4" />
			</button>
		{/if}
		{#if collapseAfterPane}
			<button
				type="button"
				class="flex h-6 w-6 cursor-pointer items-center justify-center rounded hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
				aria-label="Collapse or expand pane below"
				title="Collapse or expand pane below"
				onpointerdown={(event) => event.stopPropagation()}
				onclick={() => togglePane(collapseAfterPane)}
			>
				<ChevronDown class="h-4 w-4" />
			</button>
		{/if}
	</div>
</ResizablePrimitive.PaneResizer>

<style>
	:global([data-slot='resizable-handle'][data-direction='vertical'] .horizontal-resize-grip) {
		display: none;
	}

	:global([data-slot='resizable-handle'][data-direction='vertical'] .vertical-collapse-controls) {
		display: flex;
	}
</style>
