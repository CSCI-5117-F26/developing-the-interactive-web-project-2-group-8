<script lang="ts">
	import { ChevronRight, Folder } from '@lucide/svelte';

	let {
		folder,
		count,
		onopen
	}: {
		folder: { name: string };
		// Number of folders and items directly inside this folder.
		count: number;
		onopen: () => void;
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
		<div class="min-w-0 flex-1">
			<span class="block truncate">{folder.name}</span>
			<p class="text-xs text-muted-foreground">
				{count === 0 ? 'Empty' : `${count} ${count === 1 ? 'item' : 'items'}`}
			</p>
		</div>
		<ChevronRight class="size-4 shrink-0 text-muted-foreground" />
	</button>
</li>
