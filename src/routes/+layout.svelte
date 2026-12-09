<script lang="ts">
	import './layout.css';
	import manifest from '#lib/assets/manifest.json?url';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	import * as Sidebar from '#lib/components/ui/sidebar/index.ts';
	import AppSidebar from '#lib/components/app-sidebar.svelte';
	import { onMount } from 'svelte';
	import { Toaster } from '../lib/components/ui/sonner';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';

	let { children }: LayoutProps = $props();

	onMount(() => {});
</script>

<svelte:head>
	<link rel="manifest" href={manifest} />
	<title>RegExtra</title>
	<link rel="icon" href={favicon} />
</svelte:head>

<!-- {@render children()} -->
<Toaster />
<Sidebar.Provider open={false} class="h-svh flex-col md:h-auto md:min-h-svh md:flex-row">
	<AppSidebar />
	<main class="order-1 min-h-0 flex-1 overflow-y-auto md:order-none md:overflow-y-visible">
		{@render children?.()}
	</main>
</Sidebar.Provider>

<style>
	main {
		flex-grow: 1;
		min-width: 0;
		overflow-x: clip;
	}

	@media (max-width: 767px) {
		:global(html),
		:global(body) {
			height: 100%;
			overflow: hidden;
		}

		main {
			scrollbar-width: none;
		}

		main::-webkit-scrollbar {
			display: none;
		}
	}
</style>
