<script lang="ts">
	import { createSortable } from '@dnd-kit/svelte/sortable';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';

	type DraggableTabProps = {
		id: string;
		index: number;
	};
	let { id, index }: DraggableTabProps = $props();
	let e = $derived(id);
	const sortable = createSortable({
		get id() {
			return id;
		},
		get index() {
			return index;
		}
	});
</script>

<Tooltip.Trigger>
	<div
		class="flex h-10 w-32 cursor-pointer items-center justify-center rounded bg-gray-200 select-none"
		{@attach sortable.attach}
	>
		Item {id}
	</div>
</Tooltip.Trigger>
<Tooltip.Content>
	<p>Add to library</p>
</Tooltip.Content>

<style>
</style>
