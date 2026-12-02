<script lang="ts">
	import { DragDropProvider } from '@dnd-kit/svelte';

	import { move } from '@dnd-kit/helpers';
	import DraggableTab from './DraggableTab.svelte';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';
	import { Separator } from '#lib/components/ui/separator/index.ts';
	import { Plus } from '@lucide/svelte';
	import type { IData } from '#lib/dataTypes/IData.ts';
	import type { IDataConsumer } from '#lib/dataTypes/IDataConsumer.svelte.ts';
	import type { Snippet } from 'svelte';

	type DynamicTabBarProps = {
		consumer: () => IDataConsumer<IData>;
		ContextMenuItems?: Snippet<[{ item: IData }]>;
	};

	let { consumer, ContextMenuItems }: DynamicTabBarProps = $props();

	let snapshot: any[] = [];
	let openContextMenuId = $state<string | null>(null);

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
		// console.log('onDragOver', event);
		consumer()._data = move(consumer()._data, event);
	}

	function onDragEnd(event: any) {
		if (event.canceled) consumer()._data = snapshot;
	}

	function closeTab(uuid: string) {
		consumer()._data = consumer()._data.filter((item) => item.uuid !== uuid);
		// console.log(consumer());
	}

	function newTab() {
		var n = consumer().create(consumer().ClassName);
		// consumer().activate(n.uuid);
	}
</script>

<svelte:window onpointerdown={closeContextMenuOnOutsidePointerDown} />

<Tooltip.Provider delayDuration={500}>
	<Tooltip.Root disabled={openContextMenuId !== null}>
		<div class="sticky top-0 z-10 flex w-full max-w-full min-w-0 items-center gap-2 bg-background">
			<DragDropProvider {onDragStart} {onDragOver} {onDragEnd}>
				<div
					class="tab-scroll-container min-w-0 flex-1 overflow-x-scroll overflow-y-hidden scroll-auto"
				>
					<div class="flex w-max flex-nowrap gap-2">
						{#each consumer()._data as item, index (item)}
							<DraggableTab
								{item}
								{index}
								{ContextMenuItems}
								onClose={closeTab}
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
				class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
				onclick={newTab}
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
