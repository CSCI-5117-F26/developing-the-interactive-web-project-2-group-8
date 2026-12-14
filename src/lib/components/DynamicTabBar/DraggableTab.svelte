<script lang="ts">
	import { createSortable } from '@dnd-kit/svelte/sortable';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.ts';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';
	import { EllipsisVertical, Save, SavePen, SquarePen, Trash, Upload, X } from '@lucide/svelte';
	import { Separator } from '#lib/components/ui/separator/index.ts';
	import type { Snippet } from 'svelte';
	import type { IData, IDataConsumer } from '#lib/dataTypes/IDataConsumer.svelte.ts';

	type DraggableTabProps = {
		item: IData;
		index: number;
		consumer: () => IDataConsumer<IData>;

		ContextMenuItems?: Snippet<[{ item: IData }]>;
		contextMenuOpen: boolean;
		tooltipsDisabled: boolean;
		onContextMenuOpenChange: (open: boolean) => void;
	};
	let {
		item,
		index,
		consumer,
		ContextMenuItems,
		contextMenuOpen,
		tooltipsDisabled,
		onContextMenuOpenChange
	}: DraggableTabProps = $props();

	let active = $derived(consumer().activeUUID === item.uuid);
	const sortable = createSortable({
		get id() {
			return item;
		},
		get index() {
			return index;
		}
	});

	function openMenuFromButton(event: MouseEvent) {
		event.stopPropagation();
		const button = event.currentTarget as HTMLButtonElement;
		const bounds = button.getBoundingClientRect();
		button.dispatchEvent(
			new MouseEvent('contextmenu', {
				bubbles: true,
				cancelable: true,
				clientX: bounds.left + bounds.width / 2,
				clientY: bounds.top + bounds.height / 2
			})
		);
	}
</script>

<!-- // ondblclick={() => {}}
					// onclick={() => {
					// 	consumer().activate(item.uuid);
					// }} -->
<Tooltip.Root disabled={tooltipsDisabled}>
	<ContextMenu.Root open={contextMenuOpen} onOpenChange={onContextMenuOpenChange}>
		<Tooltip.Trigger>
			<ContextMenu.Trigger>
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
				<div
					role="group"
					aria-label={item.name}
					aria-current={active ? 'page' : undefined}
					class={[
						'flex h-8 w-38 cursor-pointer items-center gap-2 rounded px-1 transition-colors select-none max-md:h-11 max-md:w-44',
						active ? 'bg-tab-active ring-1 ring-ring ring-inset' : 'bg-tab'
					]}
					onclick={() => consumer().activate(item.uuid)}
					{@attach sortable.attach}
				>
					<span
						class="pointer-events-none ml-1 size-2 shrink-0 rounded-full bg-blue-500"
						aria-hidden="true"
					></span>
					<span class="pointer-events-none min-w-0 flex-1 truncate text-left text-xs"
						>{item.name}</span
					>
					<Separator orientation="vertical" class="my-1 " />
					<button
						type="button"
						aria-label="Open tab options"
						class="inline-flex size-6 shrink-0 items-center justify-center rounded hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-md:size-11"
						onpointerdown={(event) => event.stopPropagation()}
						onclick={openMenuFromButton}
					>
						<EllipsisVertical class="size-4" />
					</button>
				</div>
			</ContextMenu.Trigger>
		</Tooltip.Trigger>
		<ContextMenu.Content class="max-md:[&_[data-slot=context-menu-item]]:min-h-11">
			{#if ContextMenuItems}
				{@render ContextMenuItems({ item })}
			{:else}
				<!-- <ContextMenu.Item onselect={() => consumer().close(item.uuid)}>
					<Trash class="size-4" />
					<span>Close</span>
				</ContextMenu.Item> -->
			{/if}
		</ContextMenu.Content>
	</ContextMenu.Root>
	<Tooltip.Content>
		<p>{item.name}</p>
	</Tooltip.Content>
</Tooltip.Root>
