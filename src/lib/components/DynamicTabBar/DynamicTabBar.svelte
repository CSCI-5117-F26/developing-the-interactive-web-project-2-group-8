<script lang="ts">
	import { ActivationConstraint } from '@dnd-kit/abstract';
	import { DragDropProvider, KeyboardSensor, PointerSensor } from '@dnd-kit/svelte';

	import { move } from '@dnd-kit/helpers';
	import DraggableTab from './DraggableTab.svelte';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';
	import { Separator } from '#lib/components/ui/separator/index.ts';
	import { Plus } from '@lucide/svelte';
	import type { IData, IDataConsumer } from '#lib/dataTypes/IDataConsumer.svelte.ts';
	import type { Snippet } from 'svelte';
	import RenamePopup from '../RenamePopup.svelte';
	import SaveAsPopup from '../SaveAsPopup.svelte';
	import DeletePopup from '../DeletePopup.svelte';

	type DynamicTabBarProps = {
		consumer: () => IDataConsumer<IData>;
		ContextMenuItems?: Snippet<[{ item: IData }]>;
	};

	const TOUCH_DRAG_DELAY_MS = 250;
	const TOUCH_MOVEMENT_THRESHOLD = 5;

	type TouchDragConstraintOptions = {
		delay: number;
		tolerance: number;
		distance: number;
		shouldCancel: () => boolean;
	};

	class TouchDragConstraint extends ActivationConstraint<PointerEvent, TouchDragConstraintOptions> {
		#startX = 0;
		#startY = 0;
		#ready = false;
		#cancelled = false;
		#timer: ReturnType<typeof setTimeout> | undefined;

		onEvent(event: PointerEvent) {
			if (event.type === 'pointerdown') {
				this.#startX = event.clientX;
				this.#startY = event.clientY;
				this.#timer = setTimeout(() => (this.#ready = true), this.options.delay);
				return;
			}

			if (event.type === 'pointermove') {
				if (this.#cancelled) return;
				if (this.options.shouldCancel()) {
					this.abort();
					return;
				}

				const distance = Math.hypot(event.clientX - this.#startX, event.clientY - this.#startY);
				if (!this.#ready && distance > this.options.tolerance) {
					this.abort();
				} else if (this.#ready && distance > this.options.distance) {
					this.activate(event);
				}
				return;
			}

			if (event.type === 'pointerup' || event.type === 'pointercancel') this.abort();
		}

		abort() {
			this.#cancelled = true;
			if (this.#timer !== undefined) clearTimeout(this.#timer);
		}
	}

	let { consumer, ContextMenuItems }: DynamicTabBarProps = $props();

	let snapshot: any[] = [];
	let openContextMenuId = $state<string | null>(null);
	let tabScrollContainer: HTMLDivElement | undefined;
	let pendingTouchScroll:
		| {
				pointerId: number;
				startX: number;
				lastX: number;
				startedAt: number;
				scrolling: boolean;
		  }
		| undefined;
	const defaultPointerActivationConstraints = PointerSensor.defaults.activationConstraints;
	const sensors = [
		PointerSensor.configure({
			activationConstraints: (event, source) => {
				if (event.pointerType === 'touch') {
					return [
						new TouchDragConstraint({
							delay: TOUCH_DRAG_DELAY_MS,
							tolerance: TOUCH_MOVEMENT_THRESHOLD,
							distance: TOUCH_MOVEMENT_THRESHOLD,
							shouldCancel: () => source.element?.getAttribute('data-context-menu-open') === 'true'
						})
					];
				}
				return typeof defaultPointerActivationConstraints === 'function'
					? defaultPointerActivationConstraints(event, source)
					: defaultPointerActivationConstraints;
			}
		}),
		KeyboardSensor
	];

	function startTouchScroll(event: PointerEvent) {
		if (event.pointerType !== 'touch') return;
		const target = event.target;
		if (!(target instanceof Element) || !target.closest('[data-draggable-tab]')) return;
		pendingTouchScroll = {
			pointerId: event.pointerId,
			startX: event.clientX,
			lastX: event.clientX,
			startedAt: performance.now(),
			scrolling: false
		};
	}

	function scrollTabStripDuringGrace(event: PointerEvent) {
		const touchScroll = pendingTouchScroll;
		if (!touchScroll || event.pointerId !== touchScroll.pointerId || !tabScrollContainer) {
			return;
		}

		const totalDistance = event.clientX - touchScroll.startX;
		if (!touchScroll.scrolling) {
			if (
				performance.now() - touchScroll.startedAt >= TOUCH_DRAG_DELAY_MS ||
				Math.abs(totalDistance) <= TOUCH_MOVEMENT_THRESHOLD
			) {
				return;
			}
			touchScroll.scrolling = true;
		}

		tabScrollContainer.scrollLeft -= event.clientX - touchScroll.lastX;
		touchScroll.lastX = event.clientX;
	}

	function endTouchScroll(event: PointerEvent) {
		if (pendingTouchScroll?.pointerId === event.pointerId) pendingTouchScroll = undefined;
	}

	function updateContextMenuOpen(uuid: string, open: boolean) {
		if (open) openContextMenuId = uuid;
		else if (openContextMenuId === uuid) openContextMenuId = null;
	}

	function closeContextMenuOnOutsidePointerDown(event: PointerEvent) {
		const target = event.target;
		if (target instanceof Element && target.closest('[data-slot="context-menu-content"]')) return;
		openContextMenuId = null;
	}

	function onDragStart() {
		snapshot = consumer()._data.slice();
	}

	function onDragOver(event: any) {
		const orderedItems = move(
			consumer()._data.map((item) => ({ id: item.uuid, item })),
			event
		);
		consumer()._data = orderedItems.map(({ item }) => item);
	}

	function onDragEnd(event: any) {
		if (event.canceled) consumer()._data = snapshot;
	}

	function addTab() {
		const dataConsumer = consumer();
		const item = dataConsumer.create();
		dataConsumer.activate(item.uuid);
	}
</script>

<svelte:window
	onpointerdown={closeContextMenuOnOutsidePointerDown}
	onpointermove={scrollTabStripDuringGrace}
	onpointerup={endTouchScroll}
	onpointercancel={endTouchScroll}
/>

<RenamePopup {consumer} />
<SaveAsPopup {consumer} />
<DeletePopup {consumer} />

<Tooltip.Provider delayDuration={500}>
	<Tooltip.Root disabled={openContextMenuId !== null}>
		<div class="sticky top-0 z-10 flex w-full max-w-full min-w-0 items-center gap-2 bg-background">
			<DragDropProvider {sensors} {onDragStart} {onDragOver} {onDragEnd}>
				<div
					bind:this={tabScrollContainer}
					role="region"
					aria-label="Scrollable tab list"
					class="tab-scroll-container min-w-0 flex-1 scroll-fade-x overflow-x-scroll overflow-y-hidden scroll-auto"
					onpointerdown={startTouchScroll}
				>
					<div class="flex w-max flex-nowrap gap-2">
						{#each consumer()._data as item, index (item)}
							<DraggableTab
								{consumer}
								{item}
								{index}
								{ContextMenuItems}
								contextMenuOpen={openContextMenuId === item.uuid}
								tooltipsDisabled={openContextMenuId !== null}
								onContextMenuOpenChange={(open) => updateContextMenuOpen(item.uuid, open)}
							/>
						{/each}
					</div>
				</div>
			</DragDropProvider>
			<Separator orientation="vertical" class="my-1" />
			<!-- <Tooltip.Trigger> -->
			<button
				type="button"
				title="Add tab"
				class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-md:size-11"
				onclick={addTab}
			>
				<Plus class="size-4" />
			</button>
			<!-- </Tooltip.Trigger> -->
			<Tooltip.Content>
				<p>Add tab</p>
			</Tooltip.Content>
		</div>
	</Tooltip.Root>
</Tooltip.Provider>

<style>
	.tab-scroll-container {
		scrollbar-width: none;
		-ms-overflow-style: none;
	}

	.tab-scroll-container::-webkit-scrollbar {
		display: none;
	}
</style>
