<script lang="ts">
<<<<<<< HEAD
    // import * as Item from '#lib/components/ui/item/index.ts';
    import { Button } from "#lib/components/ui/button/index.ts";
    import { FileText, Eye } from "@lucide/svelte"
=======
	import type { Snippet } from 'svelte';
	// import * as Item from '#lib/components/ui/item/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { FileText, Eye } from '@lucide/svelte';
>>>>>>> b70dc70 (publishing/saving regex)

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

    console.log(file)
</script>

<li data-selection={selected} class="flex items-center gap-3 rounded-md border py-2">
    <FileText class="size-4 shrink-0 text-muted-foreground"/>

    <button type="button" class="min-w-0 flex-1 truncate hover:underline" onclick={onopen}>
        {file.name}
    </button>

    <span class="min-w-0 flex-1 text-muted-foreground">
        {#if file.updated_at}
            Updated: {file.updated_at.toLocaleString(undefined, {
						dateStyle: 'medium',
						timeStyle: 'short'
					})}
        {/if}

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
