<script lang="ts">
    import LibraryFile from "#lib/components/Library/LibraryFile.svelte";
    import * as Field from "#lib/components/ui/field/index.ts"; 
    import { Input } from "#lib/components/ui/input/index.ts";
    import * as Pagination from "#lib/components/ui/pagination/index.ts";

	let {
		files,
		selected_id = null,
		onpreview,
		publishHref,
		onopen
	}: {
		files: { id: string; name: string; updated_at: Date | null }[];
		selected_id: string | null;
		onpreview?: (id: string) => void;
		publishHref?: (id: string) => string;
		onopen: (id: string) => void;
	} = $props();


</script>

<div class="flex h-176 flex-col">
	<Field.Field orientation="horizontal">
		<Input type="search" placeholder="Search..." bind:value={search} />
	</Field.Field>
	<br />
	<ul class="gap-2">
		{#if files.length === 0}
			<p class="text-sm text-muted-foreground">
				Nothing saved yet. Use Save on a workspace tab and it will show up here.
			</p>
		{:else}
			{#each page_items as file (file.id)}
				<LibraryFile
					{file}
					selected={file.id === selected_id}
					onopen={() => onopen(file.id)}
					onpreview={onpreview ? () => onpreview(file.id) : undefined}
					publishHref={publishHref?.(file.id)}
				/>
			{/each}
		{/if}
	</ul>

</div>
