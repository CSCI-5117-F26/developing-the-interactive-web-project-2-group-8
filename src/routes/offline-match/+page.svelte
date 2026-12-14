<script lang="ts">
	import { resolve } from '$app/paths';
	import MatchEditor from '#lib/components/MatchEditor.svelte';
	import { Button } from '#lib/components/ui/button';
	// https://svelte.dev/docs/svelte/svelte-reactivity-window#online
	import { online } from 'svelte/reactivity/window';
</script>

<div class="flex h-dvh flex-col">
	<header class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
		<div>
			<h1 class="font-semibold">Match offline</h1>
		</div>
		{#if online.current}
			<Button href={resolve('/match')} variant="outline" data-sveltekit-reload>
				Open online Match
			</Button>
		{/if}
	</header>
	<div class="flex min-h-0 flex-1 flex-col">
		<MatchEditor localOnly />
	</div>
</div>
