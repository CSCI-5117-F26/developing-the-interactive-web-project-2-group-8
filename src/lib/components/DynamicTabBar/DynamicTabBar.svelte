<script lang="ts">
	import { DragDropProvider } from '@dnd-kit/svelte';
	import { move } from '@dnd-kit/helpers';
	import DraggableTab from './DraggableTab.svelte';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';
	import { Separator } from '#lib/components/ui/separator/index.ts';
	import { Plus } from '@lucide/svelte';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.ts';

	let items = $state([1]);
	let snapshot: any[] = [];

	function onDragStart() {
		snapshot = items.slice();
	}

	function onDragOver(event: any) {
		items = move(items, event);
	}

	function onDragEnd(event: any) {
		if (event.canceled) items = snapshot;
	}

	function closeTab(id: string | number) {
		items = items.filter((item) => item !== id);
	}

	function newTab() {
		items = [...items, items.length + 1];
	}
</script>

<Tooltip.Provider delayDuration={500}>
	<Tooltip.Root>
		<div class="sticky top-0 z-10 flex w-full max-w-full min-w-0 items-center gap-2 bg-background">
			<DragDropProvider {onDragStart} {onDragOver} {onDragEnd}>
				<div
					class="tab-scroll-container min-w-0 flex-1 overflow-x-scroll overflow-y-hidden scroll-auto"
				>
					<div class="flex w-max flex-nowrap gap-2">
						{#each items as id, index (id)}
							<DraggableTab {id} {index} onClose={closeTab} />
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
