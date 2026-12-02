<script lang="ts">
	import { createSortable } from '@dnd-kit/svelte/sortable';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.ts';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';
	import { Ellipsis, EllipsisVertical } from '@lucide/svelte';

	type DraggableTabProps = {
		id: string | number;
		index: number;
		onClose: (id: string | number) => void;
	};
	let { id, index, onClose }: DraggableTabProps = $props();
	let menuOpen = $state(false);
	const sortable = createSortable({
		get id() {
			return id;
		},
		get index() {
			return index;
		}
	});

	function openMenuOnRightClick(event: MouseEvent) {
		event.preventDefault();
		menuOpen = true;
	}
</script>

<Tooltip.Root>
	<Tooltip.Trigger>
		<div
			role="group"
			aria-label="Tab {id}"
			class="flex h-8 w-32 cursor-pointer items-center gap-2 rounded bg-tab px-1 select-none"
			{@attach sortable.attach}
			oncontextmenu={openMenuOnRightClick}
		>
			<!-- TODO: Better indicator of state -->
			<span
				class="pointer-events-none ml-1 size-2 shrink-0 rounded-full bg-blue-500"
				aria-hidden="true"
			></span>
			<span class="pointer-events-none min-w-0 flex-1 truncate text-left">Item {id}</span>
			<DropdownMenu.Root bind:open={menuOpen}>
				<DropdownMenu.Trigger
					class="inline-flex size-6 shrink-0 items-center justify-center rounded hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
					aria-label="Tab options"
					onpointerdown={(event) => event.stopPropagation()}
				>
					<EllipsisVertical class="size-4" />
					<!-- TODO: Make dropdown appear at cursor. Is popup better for this? -->
				</DropdownMenu.Trigger>
				<DropdownMenu.Content side="bottom" align="end">
					<DropdownMenu.Item onclick={() => onClose(id)}>Close tab</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>
	</Tooltip.Trigger>
	<Tooltip.Content>
		<p>eeb</p>
	</Tooltip.Content>
</Tooltip.Root>

<style>
</style>
