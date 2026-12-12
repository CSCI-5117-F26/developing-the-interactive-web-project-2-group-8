<script lang="ts">
	import './layout.css';
	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	import * as Sidebar from '#lib/components/ui/sidebar/index.ts';
	import AppSidebar from '#lib/components/app-sidebar.svelte';
	import { Toaster } from '../lib/components/ui/sonner';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>RegExtra</title>
	<link rel="icon" href={favicon} />
</svelte:head>

<Toaster />
{#if page.route.id === '/' || page.route.id === '/login'}
	<main>
		{@render children?.()}
	</main>
{:else}
	<Sidebar.Provider open={false}>
		<AppSidebar />
		<main>
			{@render children?.()}
		</main>
	</Sidebar.Provider>
{/if}

<style>
	main {
		flex-grow: 1;
		min-width: 0;
		overflow-x: clip;
	}
</style>
