<script lang="ts">
	import { setContext } from 'svelte';
	import { page } from '$app/state';
	import './layout.css';
	import manifest from '#lib/assets/manifest.json?url';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	import * as Sidebar from '#lib/components/ui/sidebar/index.ts';
	import AppSidebar from '#lib/components/app-sidebar.svelte';
	import { Button } from '#lib/components/ui/button';
	import ThemeSettingsPanel from '#lib/components/ThemeSettings.svelte';
	import {
		loadThemeSettings,
		selectedTheme,
		themeStorageKey,
		themeContext,
		type ThemeSettings
	} from '#lib/themes.ts';
	import { Toaster } from '../lib/components/ui/sonner';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';

	let { children, data }: LayoutProps = $props();
	let settings = $state(loadThemeSettings());
	let themeSettingsOpen = $state(false);
	let activeTheme = $derived(selectedTheme(settings));

	setContext(themeContext, () => activeTheme);

	$effect(() => {
		const { id, colors, chrome, blockText } = activeTheme;
		const root = document.documentElement;
		root.dataset.theme = id;
		root.style.setProperty('--blockly-block-text', blockText);
		for (const [key, value] of Object.entries(colors)) {
			root.style.setProperty('--theme-' + key, value);
		}
		const chromeKeys = [
			'sidebar',
			'sidebar-text',
			'border',
			'input',
			'ring',
			'cursor',
			'error',
			'tab',
			'active-tab'
		] as const;
		for (const key of chromeKeys) {
			if (chrome) root.style.setProperty('--theme-' + key, chrome[key]);
			else root.style.removeProperty('--theme-' + key);
		}
	});

	function updateThemeSettings(next: ThemeSettings) {
		settings = next;
		try {
			localStorage.setItem(themeStorageKey, JSON.stringify(next));
			return true;
		} catch {
			return false;
		}
	}

	function openThemeSettings() {
		themeSettingsOpen = true;
	}
</script>

<svelte:head>
	<link rel="manifest" href={manifest} />
	<title>RegExtra</title>
	<link rel="icon" href={favicon} />
</svelte:head>

<Toaster />
<Sidebar.Provider open={false} class="h-svh flex-col md:h-auto md:min-h-svh md:flex-row">
	<AppSidebar />
	<main class="order-1 min-h-0 flex-1 overflow-y-auto md:order-none md:overflow-y-visible">
		{@render children?.()}
	</main>
{:else}
	<Sidebar.Provider
		open={false}
		class={['flex-col md:flex-row', editorRoutes.has(page.route.id ?? '') && 'max-md:h-dvh']}
	>
		<AppSidebar {openThemeSettings} />
		<main class="flex flex-col max-md:isolate max-md:min-h-0 md:block">
			<div class="min-h-0 flex-1 md:contents">
				{@render children?.()}
			</div>
		</main>
	</Sidebar.Provider>
{/if}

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
