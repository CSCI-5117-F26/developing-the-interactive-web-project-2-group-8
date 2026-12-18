<script lang="ts">
	import type { Snippet } from 'svelte';
	import LibraryFile from '#lib/components/Library/LibraryFile.svelte';
	import * as Field from '#lib/components/ui/field/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import * as Pagination from '#lib/components/ui/pagination/index.ts';

	let {
		files,
		selected_id = null,
		onpreview,
		publishHref,
		actions,
		onopen
	}: {
		files: { id: string; name: string; updated_at: Date | null }[];
		selected_id: string | null;
		onpreview?: (id: string) => void;
		publishHref?: (id: string) => string;
		actions?: Snippet<[{ id: string; name: string }]>;
		onopen: (id: string) => void;
	} = $props();

	let search = $state('');
	let page = $state(1);
	const per_page = 12;

	let filtered = $derived(files.filter((f) => f.name.toLowerCase().includes(search.toLowerCase())));
	let page_items = $derived(filtered.slice((page - 1) * per_page, page * per_page));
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
				>
					{@render actions?.(file)}
				</LibraryFile>
			{/each}
		{/if}
	</ul>

	<Pagination.Root count={filtered.length} perPage={per_page} bind:page class="mt-auto">
		{#snippet children({ pages, currentPage })}
			<Pagination.Content>
				<Pagination.Item>
					<Pagination.Previous />
				</Pagination.Item>
				{#each pages as page (page.key)}
					{#if page.type === 'ellipsis'}
						<Pagination.Item>
							<Pagination.Ellipsis />
						</Pagination.Item>
					{:else}
						<Pagination.Item>
							<Pagination.Link {page} isActive={currentPage === page.value}>
								{page.value}
							</Pagination.Link>
						</Pagination.Item>
					{/if}
				{/each}
				<Pagination.Item>
					<Pagination.Ellipsis />
				</Pagination.Item>
				<Pagination.Item>
					<Pagination.Next />
				</Pagination.Item>
			</Pagination.Content>
		{/snippet}
	</Pagination.Root>
</div>
