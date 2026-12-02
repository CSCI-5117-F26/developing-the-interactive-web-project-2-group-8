<script lang="ts">
	import { createSortable } from '@dnd-kit/svelte/sortable';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.ts';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';
	import { EllipsisVertical } from '@lucide/svelte';
	import { Separator } from '#lib/components/ui/separator/index.ts';

	type DraggableTabProps = {
		id: string | number;
		index: number;
		onClose: (id: string | number) => void;
	};
	let { id, index, onClose }: DraggableTabProps = $props();
	const sortable = createSortable({
		get id() {
			return id;
		},
		get index() {
			return index;
		}
	});

	function openMenuFromButton(event: MouseEvent) {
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

<Tooltip.Root>
	<ContextMenu.Root>
		<Tooltip.Trigger>
			<ContextMenu.Trigger>
				<div
					role="group"
					aria-label="Tab {id}"
					class="flex h-8 w-32 cursor-pointer items-center gap-2 rounded bg-tab px-1 select-none"
					{@attach sortable.attach}
				>
					<span
						class="pointer-events-none ml-1 size-2 shrink-0 rounded-full bg-blue-500"
						aria-hidden="true"
					></span>
					<span class="pointer-events-none min-w-0 flex-1 truncate text-left">Item {id}</span>
					<Separator orientation="vertical" class="my-1 " />
					<button
						type="button"
						aria-label="Open tab options"
						class="inline-flex size-6 shrink-0 items-center justify-center rounded hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
						onpointerdown={(event) => event.stopPropagation()}
						onclick={openMenuFromButton}
					>
						<EllipsisVertical class="size-4" />
					</button>
				</div>
			</ContextMenu.Trigger>
		</Tooltip.Trigger>
		<ContextMenu.Content>
			<ContextMenu.Item onclick={() => onClose(id)}>Close tab</ContextMenu.Item>
		</ContextMenu.Content>
	</ContextMenu.Root>
	<Tooltip.Content>
		<p>eeb</p>
	</Tooltip.Content>
</Tooltip.Root>
