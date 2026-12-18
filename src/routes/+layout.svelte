<script lang="ts">
	import { setContext, untrack } from 'svelte';
	import { page } from '$app/state';
	import './layout.css';
	import favicon from '#lib/assets/icon.svg';
	import { resolve } from '$app/paths';
	import type { LayoutProps } from './$types';

	import * as Sidebar from '#lib/components/ui/sidebar/index.ts';
	import AppSidebar from '#lib/components/app-sidebar.svelte';
	import { Button } from '#lib/components/ui/button';
	import ThemeSettingsPanel from '#lib/components/ThemeSettings.svelte';
	import { authClient } from '#lib/auth.client.ts';
	import {
		loadThemeSettings,
		nativeColorScheme,
		paletteContrast,
		saveBrowserThemeSettings,
		selectedTheme,
		themeContext,
		type AccountThemeSettings,
		type ThemeSettings
	} from '#lib/themes.ts';
	import { Toaster } from '../lib/components/ui/sonner';

	const editorRoutes = new Set(['/match', '/substitution', '/extraction']);
	const themeEndpoint = resolve('/api/account/theme');

	let { children, data }: LayoutProps = $props();
	const session = authClient.useSession();
	let accountId = $derived($session.data?.user.id);
	let browserSettings = $state(loadThemeSettings());
	let accountSettings = $state<AccountThemeSettings>();
	let currentAccountSettings = $derived(
		accountSettings?.userId === accountId ? accountSettings : undefined
	);
	let settings = $derived(currentAccountSettings?.settings ?? browserSettings);
	let themeRequest: AbortController | undefined;
	let loadingThemes = $state(false);
	let savingThemes = $state(false);
	let themeMessage = $state('');
	let themeSettingsOpen = $state(false);
	let activeTheme = $derived(selectedTheme(settings));

	setContext(themeContext, () => activeTheme);

	$effect(() => {
		const userId = accountId;
		accountSettings = undefined;
		loadingThemes = false;
		savingThemes = false;
		themeMessage = '';
		if (userId) void untrack(() => refreshAccountThemes(userId));
		return () => themeRequest?.abort();
	});

	$effect(() => {
		const { id, colors, chrome, blockText, accents } = activeTheme;
		const root = document.documentElement;
		const scheme = nativeColorScheme(colors);
		root.dataset.theme = id;
		root.dataset.themeScheme = scheme;
		root.toggleAttribute(
			'data-regex-underline-only',
			id === 'custom' && paletteContrast(colors) < 6
		);
		root.style.colorScheme = scheme;
		root.style.setProperty('--blockly-block-text', blockText);
		root.style.setProperty('--blockly-category-selection-text', accents?.text ?? blockText);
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

	function rememberTheme(settings: ThemeSettings, userId?: string) {
		browserSettings = settings;
		try {
			saveBrowserThemeSettings(settings, userId);
		} catch {
			themeMessage = userId
				? 'Your themes synced to your account, but this browser could not save a copy.'
				: 'Browser storage is unavailable. Changes will reset on reload.';
		}
	}

	async function refreshAccountThemes(userId: string) {
		themeRequest?.abort();
		const request = new AbortController();
		themeRequest = request;
		loadingThemes = true;
		themeMessage = '';

		try {
			const response = await fetch(themeEndpoint, { signal: request.signal, cache: 'no-store' });
			if (!response.ok) throw new Error();
			const saved: AccountThemeSettings = await response.json();
			if (request.signal.aborted || accountId !== userId) return false;
			if (saved.userId !== userId) throw new Error();
			accountSettings = saved;
			if (saved.revision !== null) rememberTheme(saved.settings, userId);
			return true;
		} catch {
			if (!request.signal.aborted && accountId === userId) {
				themeMessage = 'Could not load your account themes. Reopen settings to try again.';
			}
			return false;
		} finally {
			if (!request.signal.aborted && accountId === userId) loadingThemes = false;
		}
	}

	async function updateThemeSettings(next: ThemeSettings) {
		const userId = accountId;
		themeMessage = '';
		if (userId) {
			const saved = currentAccountSettings;
			if (!saved || loadingThemes || savingThemes) return false;

			savingThemes = true;
			try {
				const response = await fetch(themeEndpoint, {
					method: 'PUT',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ userId, revision: saved.revision, settings: next })
				});
				if (accountId !== userId) return false;

				if (response.status === 409) {
					if (await refreshAccountThemes(userId)) {
						themeMessage =
							'Themes changed on another device. Review the latest settings and try again.';
					}
					return false;
				}
				if (response.status === 400) {
					themeMessage = 'Theme settings are invalid or exceed the limit of 100 custom themes.';
					return false;
				}
				if (!response.ok) throw new Error();

				const updated: AccountThemeSettings = await response.json();
				if (accountId !== userId) return false;
				accountSettings = updated;
				rememberTheme(updated.settings, userId);
				return true;
			} catch {
				if (accountId === userId)
					themeMessage = 'Could not sync your theme. Try again when online.';
				return false;
			} finally {
				if (accountId === userId) savingThemes = false;
			}
		}

		rememberTheme(next);
		return true;
	}

	function openThemeSettings() {
		themeSettingsOpen = true;
		if (accountId && !savingThemes) void refreshAccountThemes(accountId);
	}
</script>

<svelte:head>
	<link rel="manifest" href={resolve('/manifest.webmanifest')} />
	<title>RegExtra</title>
	<link rel="icon" href={favicon} />
</svelte:head>

{#snippet themeButton(className = '')}
	<Button class={className} variant="outline" size="sm" onclick={openThemeSettings}>
		Theme settings
	</Button>
{/snippet}

<Toaster />
<ThemeSettingsPanel
	bind:open={themeSettingsOpen}
	{settings}
	signedIn={Boolean(accountId)}
	disabled={loadingThemes || savingThemes || Boolean(accountId && !currentAccountSettings)}
	message={loadingThemes ? 'Loading account themes...' : themeMessage}
	onChange={updateThemeSettings}
/>
{#if !data.showSidebar}
	<Button class="absolute top-4 right-4" variant="outline" size="sm" onclick={openThemeSettings}>
		Theme settings
	</Button>
	<main>
		{@render children?.()}
	</main>
{:else}
	<Sidebar.Provider
		open={false}
		class="h-svh flex-col max-md:overflow-hidden md:h-auto md:flex-row"
	>
		<AppSidebar {openThemeSettings} />
		<main
			class="order-1 flex min-h-0 flex-col overflow-y-auto md:order-none md:block md:overflow-y-visible"
		>
			<div class="flex justify-end px-3 pt-2 md:hidden">
				{@render themeButton()}
			</div>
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
