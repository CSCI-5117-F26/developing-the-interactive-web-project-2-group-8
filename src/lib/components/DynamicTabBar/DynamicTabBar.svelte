<script lang="ts">
	import { DragDropProvider } from '@dnd-kit/svelte';
	import { move } from '@dnd-kit/helpers';
	import DraggableTab from './DraggableTab.svelte';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';

	let items = $state([1, 2, 3, 4]);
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
</script>

<Tooltip.Root>
	<DragDropProvider {onDragStart} {onDragOver} {onDragEnd}>
		<ul class="list">
			{#each items as id, index (id)}
				<DraggableTab {id} {index} />
			{/each}
		</ul>
	</DragDropProvider>
</Tooltip.Root>
