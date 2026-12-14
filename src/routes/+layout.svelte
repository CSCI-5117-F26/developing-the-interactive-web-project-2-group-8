<script lang="ts">
	import { setContext } from 'svelte';
<<<<<<< HEAD
	import { page } from '$app/state';
=======
>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
	import './layout.css';
	import favicon from '#lib/assets/icon.svg';
	import { resolve } from '$app/paths';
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
	<link rel="manifest" href={resolve('/manifest.webmanifest')} />
	<title>RegExtra</title>
	<link rel="icon" href={favicon} />
</svelte:head>

<<<<<<< HEAD
=======
{#snippet themeButton(className = '')}
	<Button class={className} variant="outline" size="sm" onclick={openThemeSettings}>
		Theme settings
	</Button>
{/snippet}

>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
<Toaster />
<ThemeSettingsPanel bind:open={themeSettingsOpen} {settings} onChange={updateThemeSettings} />
{#if !data.showSidebar}
	{@render themeButton('absolute top-4 right-4')}
	<main>
		{@render children?.()}
	</main>
{:else}
	<Sidebar.Provider
		open={false}
<<<<<<< HEAD
		class={['flex-col md:flex-row', editorRoutes.has(page.route.id ?? '') && 'max-md:h-dvh']}
	>
		<AppSidebar {openThemeSettings} />
		<main class="flex flex-col max-md:isolate max-md:min-h-0 md:block">
=======
		class="h-svh flex-col max-md:overflow-hidden md:h-auto md:flex-row"
	>
		<AppSidebar {openThemeSettings} />
		<main
			class="order-1 flex min-h-0 flex-col overflow-y-auto md:order-none md:block md:overflow-y-visible"
		>
			<div class="flex justify-end px-3 pt-2 md:hidden">
				{@render themeButton()}
			</div>
>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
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
</style>
