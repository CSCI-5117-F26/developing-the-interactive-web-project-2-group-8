<script lang="ts">
	import type { Snippet } from 'svelte';
	import LibraryFile from '#lib/components/Library/LibraryFile.svelte';
	import * as Field from '#lib/components/ui/field/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import * as Pagination from '#lib/components/ui/pagination/index.ts';
	import { cn } from '#lib/utils.ts';

	let {
		files,
		selected_id = null,
		onpreview,
<<<<<<< HEAD
		publishHref,
		actions,
		onopen
=======
		onopen,
		emptyMessage = 'Nothing saved yet. Use Save on a workspace tab and it will show up here.',
		class: className
>>>>>>> 1a45f4e (Input > Settings > Output)
	}: {
		files: { id: string; name: string; updated_at: Date | null }[];
		selected_id: string | null;
		onpreview?: (id: string) => void;
		publishHref?: (id: string) => string;
		actions?: Snippet<[{ id: string; name: string }]>;
		onopen: (id: string) => void;
		emptyMessage?: string;
		class?: string;
	} = $props();


	let filtered = $derived(files.filter((f) => f.name.toLowerCase().includes(search.toLowerCase())));
	let page_items = $derived(filtered.slice((page - 1) * per_page, page * per_page));

	$effect(() => {
		const lastPage = Math.max(1, Math.ceil(filtered.length / per_page));
		if (page > lastPage) page = lastPage;
	});
</script>

<<<<<<< HEAD
<div class="flex min-w-0 flex-col gap-3">
=======
<div class={cn('flex h-176 flex-col', className)}>
>>>>>>> 1a45f4e (Input > Settings > Output)
	<Field.Field orientation="horizontal">
		<Input type="search" placeholder="Search..." bind:value={search} oninput={() => (page = 1)} />
	</Field.Field>
<<<<<<< HEAD
	{#if files.length === 0}
		<p class="text-sm text-muted-foreground">
			Nothing saved yet. Use Save on a workspace tab and it will show up here.
		</p>
	{:else if filtered.length === 0}
		<p class="text-sm text-muted-foreground">No matching items.</p>
	{:else}
		<ul class="flex min-w-0 flex-col gap-2">
=======
	<br />
	<ul class="min-h-0 gap-2 overflow-y-auto">
		{#if files.length === 0}
			<p class="text-sm text-muted-foreground">
				{emptyMessage}
			</p>
		{:else}
>>>>>>> 1a45f4e (Input > Settings > Output)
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
		</ul>
	{/if}

	{#if filtered.length > per_page}
		<Pagination.Root count={filtered.length} perPage={per_page} bind:page>
			{#snippet children({ pages, currentPage })}
				<Pagination.Content class="flex-wrap">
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
						<Pagination.Next />
					</Pagination.Item>
				</Pagination.Content>
			{/snippet}
		</Pagination.Root>
	{/if}
</div>
