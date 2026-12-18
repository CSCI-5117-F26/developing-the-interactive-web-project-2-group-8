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
	let menuButton: HTMLButtonElement | undefined;
	let touchHold:
		{ pointerId: number; x: number; y: number; timer: ReturnType<typeof setTimeout> } | undefined;
	let lastTouchTap:
		{ x: number; y: number; at: number; timer: ReturnType<typeof setTimeout> } | undefined;
	let suppressTouchDoubleClick = false;
	let suppressTouchDoubleClickTimer: ReturnType<typeof setTimeout> | undefined;

	const sortable = createSortable({
		get id() {
			return item.uuid;
		},
		get index() {
			return index;
		}
	});

	function openMenuFromButton(event: MouseEvent) {
		event.stopPropagation();
		const button = event.currentTarget as HTMLButtonElement;
		const bounds = button.getBoundingClientRect();
		dispatchContextMenu(button, bounds.left + bounds.width / 2, bounds.top + bounds.height / 2);
	}

	function dispatchContextMenu(button: HTMLButtonElement, clientX: number, clientY: number) {
		button.dispatchEvent(
			new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX, clientY })
		);
	}

	function startTouchContextMenuHold(event: PointerEvent) {
		if (event.pointerType !== 'touch' || contextMenuOpen) return;
		clearTouchContextMenuHold();

		const pointerId = event.pointerId;
		const x = event.clientX;
		const y = event.clientY;
		const timer = setTimeout(() => {
			if (menuButton) dispatchContextMenu(menuButton, x, y);
			touchHold = undefined;
		}, 1000);
		touchHold = { pointerId, x, y, timer };
	}

	function cancelTouchContextMenuHold(event: PointerEvent) {
		if (!touchHold || touchHold.pointerId !== event.pointerId) return;
		if (
			event.type === 'pointermove' &&
			Math.hypot(event.clientX - touchHold.x, event.clientY - touchHold.y) <= 5
		) {
			return;
		}
		clearTouchContextMenuHold();
	}

	function handleTabPointerUp(event: PointerEvent) {
		const isTouchTap =
			event.pointerType === 'touch' &&
			touchHold?.pointerId === event.pointerId &&
			Math.hypot(event.clientX - touchHold.x, event.clientY - touchHold.y) <= 5 &&
			!contextMenuOpen &&
			!(event.target instanceof Node && menuButton?.contains(event.target));
		cancelTouchContextMenuHold(event);
		if (!isTouchTap) return;

		const now = performance.now();
		const previousTap = lastTouchTap;
		if (previousTap) clearTimeout(previousTap.timer);
		if (
			previousTap &&
			now - previousTap.at <= 350 &&
			Math.hypot(event.clientX - previousTap.x, event.clientY - previousTap.y) <= 30
		) {
			lastTouchTap = undefined;
			suppressTouchDoubleClick = true;
			if (suppressTouchDoubleClickTimer !== undefined) {
				clearTimeout(suppressTouchDoubleClickTimer);
			}
			suppressTouchDoubleClickTimer = setTimeout(() => {
				suppressTouchDoubleClick = false;
			}, 500);
			consumer().rename(item.uuid);
			return;
		}

		const timer = setTimeout(() => {
			if (lastTouchTap?.timer === timer) lastTouchTap = undefined;
		}, 350);
		lastTouchTap = { x: event.clientX, y: event.clientY, at: now, timer };
	}

	function clearTouchContextMenuHold() {
		if (!touchHold) return;
		clearTimeout(touchHold.timer);
		touchHold = undefined;
	}

	function handleTabContextMenu(event: MouseEvent) {
		event.preventDefault();
		if (event.target instanceof Node && menuButton?.contains(event.target)) return;
		if (menuButton) dispatchContextMenu(menuButton, event.clientX, event.clientY);
	}

	function handleDoubleClick() {
		if (suppressTouchDoubleClick) {
			suppressTouchDoubleClick = false;
			if (suppressTouchDoubleClickTimer !== undefined) {
				clearTimeout(suppressTouchDoubleClickTimer);
				suppressTouchDoubleClickTimer = undefined;
			}
			return;
		}
		consumer().rename(item.uuid);
	}
</script>

<Tooltip.Root disabled={tooltipsDisabled}>
	<ContextMenu.Root open={contextMenuOpen} onOpenChange={onContextMenuOpenChange}>
		<Tooltip.Trigger>
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
			<div
				role="group"
				aria-label={item.name}
				aria-current={active ? 'page' : undefined}
				data-draggable-tab
				data-context-menu-open={contextMenuOpen}
				class={[
					'flex h-8 w-38 cursor-pointer touch-pan-y items-center gap-2 rounded px-1 ring-1 transition-colors select-none ring-inset max-md:h-11 max-md:w-44',
					active
						? 'bg-tab-active font-semibold ring-foreground/40'
						: 'bg-tab ring-(--editor-divider)'
				]}
				onclick={() => consumer().activate(item.uuid)}
				ondblclick={handleDoubleClick}
				onpointerdown={startTouchContextMenuHold}
				onpointermove={cancelTouchContextMenuHold}
				onpointerup={handleTabPointerUp}
				onpointercancel={cancelTouchContextMenuHold}
				oncontextmenu={handleTabContextMenu}
				{@attach sortable.attach}
			>
				<span
					class={[
						'pointer-events-none ml-1 size-2 shrink-0 rounded-full bg-foreground',
						!active && 'invisible'
					]}
					aria-hidden="true"
				></span>
				<span class="pointer-events-none min-w-0 flex-1 truncate text-left text-xs"
					>{item.name}</span
				>
				<Separator orientation="vertical" class="my-1 " />
				<ContextMenu.Trigger class="flex shrink-0 items-center">
					<button
						bind:this={menuButton}
						type="button"
						aria-label="Open tab options"
						class="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-md:size-11"
						onpointerdown={(event) => event.stopPropagation()}
						onclick={openMenuFromButton}
					>
						<EllipsisVertical class="pointer-events-none size-4" />
					</button>
				</ContextMenu.Trigger>
			</div>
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
