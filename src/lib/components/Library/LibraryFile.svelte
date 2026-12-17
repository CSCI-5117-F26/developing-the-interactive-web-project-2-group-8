<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { FileText, Eye } from '@lucide/svelte';

	let {
		file,
		selected = false,
		onpreview,
		publishHref,
		children,
		onopen
	}: {
		file: { id: string; name: string; updated_at: Date | null };
		selected?: boolean;
		onpreview?: () => void;
		publishHref?: string;
		children?: Snippet;
		onopen: () => void;
	} = $props();
</script>

<li
	data-selection={selected}
<<<<<<< HEAD
	class="flex min-w-0 items-center gap-3 rounded-md border bg-card p-3 text-card-foreground"
=======
	class="flex items-center gap-3 rounded-md border py-2 data-[selection=true]:border-ring data-[selection=true]:bg-accent"
>>>>>>> 1a45f4e (Input > Settings > Output)
>
	<FileText class="size-4 shrink-0 text-muted-foreground" />

	<div class="min-w-0 flex-1">
		<button
			type="button"
			class="block max-w-full cursor-pointer truncate text-left hover:underline"
			onclick={onopen}
		>
			{file.name}
		</button>
		{#if file.updated_at}
			<p class="text-xs text-muted-foreground">
				Updated {file.updated_at.toLocaleString(undefined, {
					dateStyle: 'medium',
					timeStyle: 'short'
				})}
			</p>
		{/if}
	</div>

	{#if onpreview}
		<Button
			onclick={onpreview}
			aria-pressed={selected}
			variant="ghost"
			class="size-8 shrink-0"
			aria-label={`Preview: ${file.name}`}
		>
			<Eye />
		</Button>
	{/if}
	{#if publishHref}
		<Button href={publishHref} variant="outline" size="sm">Publish...</Button>
	{/if}
	{@render children?.()}
</li>
