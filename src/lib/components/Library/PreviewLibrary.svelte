<script lang="ts">
    import * as Resizable from '#lib/components/ui/resizable/index.ts';
	import Library from './Library.svelte';

    let {
		files,
		selected_id = null,
		onpreview,
		publishHref,
		actions,
		onopen,
		emptyMessage = 'Nothing saved yet. Use Save on a workspace tab and it will show up here.',
        type = 'test_string'
	}: {
		files: { id: string; name: string; updated_at: Date | null }[];
		selected_id: string | null;
		onpreview?: (id: string) => void;
		publishHref?: (id: string) => string;
		actions?: Snippet<[{ id: string; name: string }]>;
		onopen: (id: string) => void;
		emptyMessage?: string;
        type?: string;
	} = $props();

    
</script>

<Resizable.PaneGroup direction="horizontal" class="min-h-0 flex-1">
	<Resizable.Pane>
		<Library files={files}
			selected_id={selected_id}
			onopen={onopen}
			actions={actions}></Library>
	</Resizable.Pane>
	<Resizable.Handle
		class="hidden [--border:var(--editor-divider)] hover:bg-foreground/50 md:flex"
		withHandle
	/>
	<Resizable.Pane
		// class={['min-w-0', mobileView !== 'test-text' && 'max-md:hidden']}
		defaultSize={50}
	>
		<textarea>
            Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts
            Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts
            Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts
            Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts Butts
        </textarea>	
	</Resizable.Pane>
</Resizable.PaneGroup>