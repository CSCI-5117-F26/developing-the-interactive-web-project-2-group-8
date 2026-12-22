<script lang="ts">
	import { ChevronRight, Folder, Ellipsis, PenLine, Trash } from '@lucide/svelte';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.ts';

	let {
		folder,
		count,
		onopen,
		ondeletefolder,
		onrenamefolder
	}: {
		folder: { name: string };
		// Number of folders and items directly inside this folder.
		count: number;
		onopen: () => void;
		ondeletefolder?: () => void;
		onrenamefolder?: () => void;
	} = $props();
</script>

<li>
	<button
		type="button"
		class="flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md border bg-card p-3 text-left text-card-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
		onclick={onopen}
		aria-label={`Open folder: ${folder.name}`}
	>
		<Folder class="size-4 shrink-0 text-muted-foreground" />
		<div class="min-w-0">
			<span class="block truncate">{folder.name}</span>
			<p class="text-xs text-muted-foreground">
				{count === 0 ? 'Empty' : `${count} ${count === 1 ? 'item' : 'items'}`}
			</p>
		</div>
		{#if (onrenamefolder || ondeletefolder) }
		<ChevronRight class="size-4 shrink-0 text-muted-foreground" />
        <DropdownMenu.Root>
			<DropdownMenu.Trigger
				class={buttonVariants({ variant: 'outline', size: 'sm', class: 'ml-auto max-sm:min-h-11' })}
			>
				<Ellipsis/>
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="end">
				<DropdownMenu.Item onSelect={onrenamefolder}>
                    <PenLine/>
                    Rename
				</DropdownMenu.Item>
				<DropdownMenu.Separator />
				<DropdownMenu.Item
					variant="destructive"
					onSelect={ondeletefolder}
				>
					<Trash/> Delete
				</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	{:else}
		<ChevronRight class="size-4 shrink-0 text-muted-foreground ml-auto" />
    {/if}
	</button>

</li>
