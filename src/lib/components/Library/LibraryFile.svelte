<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.ts';
	import { FileText, Eye } from '@lucide/svelte';
    import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.ts';
    import { Ellipsis, PenLine, Trash } from '@lucide/svelte';

	let {
		file,
		selected = false,
		onpreview,
		publishHref,
		children,
		onopen,
        onrename,
        ondelete
	}: {
		file: { id: string; name: string; updated_at: Date | null };
		selected?: boolean;
		onpreview?: () => void;
		publishHref?: string;
		children?: Snippet;
		onopen: () => void;
        onrename?: () => void;
        ondelete?: () => void;
	} = $props();
</script>

<li
	data-selection={selected}
	class="flex min-w-0 items-center gap-3 rounded-md border bg-card p-3 text-card-foreground data-[selection=true]:bg-tab-active"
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
    {#if (onrename || ondelete) }
        <DropdownMenu.Root>
			<DropdownMenu.Trigger
				class={buttonVariants({ variant: 'outline', size: 'sm', class: 'max-sm:min-h-11' })}
			>
				<Ellipsis/>
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="end">
				<DropdownMenu.Item onSelect={onrename}>
                    <PenLine/>
                    Rename
				</DropdownMenu.Item>
				<DropdownMenu.Separator />
				<DropdownMenu.Item
					variant="destructive"
					onSelect={ondelete}
				>
					<Trash/> Delete
				</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
    {/if}
	{@render children?.()}
</li>
