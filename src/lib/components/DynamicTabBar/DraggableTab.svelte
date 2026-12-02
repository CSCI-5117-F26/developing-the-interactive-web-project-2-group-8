<script lang="ts">
	import { createSortable } from '@dnd-kit/svelte/sortable';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.ts';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';
	import {
		EllipsisVertical,
		Save,
		SavePen,
		SquarePen,
		Trash,
		Trash2,
		Upload,
		X
	} from '@lucide/svelte';
	import { Separator } from '#lib/components/ui/separator/index.ts';
	import type { IData } from '#lib/dataTypes/IData.ts';

	type DraggableTabProps = {
		item: IData;
		index: number;
		onClose: (uuid: string) => void;
	};
	let { item, index, onClose }: DraggableTabProps = $props();
	const sortable = createSortable({
		get id() {
			return item;
		},
		get index() {
			return index;
		}

		// get group() {
		// 	return 'TODO';
		// }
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
					aria-label={item.name}
					class="flex h-8 w-38 cursor-pointer items-center gap-2 rounded bg-tab px-1 select-none"
					{@attach sortable.attach}
					ondblclick={() => {}}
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
			<ContextMenu.Group>
				<ContextMenu.Label>{item.name}</ContextMenu.Label>
				<ContextMenu.Separator />
				<ContextMenu.Item><SquarePen />Rename</ContextMenu.Item>
				<ContextMenu.Item onclick={() => onClose(item.uuid)}><X />Close</ContextMenu.Item>
			</ContextMenu.Group>
			<ContextMenu.Separator />
			<ContextMenu.Group>
				<ContextMenu.Item><Save />Save</ContextMenu.Item>
				<ContextMenu.Item><SavePen />Save As</ContextMenu.Item>
				<ContextMenu.Item><Upload />Export</ContextMenu.Item>
				<ContextMenu.Separator />
				<ContextMenu.Item variant="destructive"><Trash />Delete</ContextMenu.Item>
			</ContextMenu.Group>
		</ContextMenu.Content>
	</ContextMenu.Root>
	<Tooltip.Content>
		<p>{item.name}</p>
	</Tooltip.Content>
</Tooltip.Root>
