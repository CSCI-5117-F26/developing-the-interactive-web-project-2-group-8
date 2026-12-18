<script lang="ts">
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import type { ComponentProps, Snippet } from 'svelte';
	import Library from './Library.svelte';

	type LibraryPopupProps = {
		open: boolean;
		title: string;
		files: ComponentProps<typeof Library>['files'];
		emptyMessage: string;
		selected_id?: string | null;
		onopen: (id: string) => void;
		// Shown between the list and the buttons.
		options?: Snippet;
		// Buttons shown next to Cancel.
		actions?: Snippet;
	};
	let {
		open = $bindable(),
		title,
		files,
		emptyMessage,
		selected_id = null,
		onopen,
		options,
		actions
	}: LibraryPopupProps = $props();
</script>

<AlertDialog.Root bind:open>
	<AlertDialog.Content
		class="max-h-[90dvh] gap-4 overflow-y-auto p-4 data-[size=default]:sm:max-w-2xl"
	>
		<AlertDialog.Title>{title}</AlertDialog.Title>
		<Library {files} {selected_id} {onopen} {emptyMessage} />
		{@render options?.()}
		<div class="flex flex-wrap justify-end gap-2">
			<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
			{@render actions?.()}
		</div>
	</AlertDialog.Content>
</AlertDialog.Root>
