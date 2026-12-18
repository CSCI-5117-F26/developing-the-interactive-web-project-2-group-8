<script lang="ts">
	import * as Sidebar from '#lib/components/ui/sidebar/index.ts';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';

	import {
		Funnel,
		Library,
		Palette,
		Plus,
		Replace,
		ScanSearch,
		setLucideProps,
		Telescope,
		User,
		Workflow,
		type LucideIcon
	} from '@lucide/svelte';
	import { getContext, type Component } from 'svelte';
	import SidebarGroup from './ui/sidebar/sidebar-group.svelte';
	import { Header } from './ui/sheet';
	import AccountInfo from './Account/AccountInfo.svelte';
	import type { SidebarMenuButtonVariant } from './ui/sidebar/sidebar-menu-button.svelte';
	import { authClient } from '#lib/auth.client.ts';
	import { themeContext, type ActiveTheme } from '#lib/themes.ts';
	import { Button } from './ui/button';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	let { openThemeSettings }: { openThemeSettings: () => void } = $props();

	const sidebar = Sidebar.useSidebar();
	const session = authClient.useSession();
	const readTheme = getContext<(() => ActiveTheme) | undefined>(themeContext);
	let activeTheme = $derived(readTheme?.());
	let toolTheme = $derived(activeTheme?.id === 'tokyo-night' ? undefined : activeTheme);

	type ITool = {
		name: string;
		url: `/${string}`;
		icon: LucideIcon;
		color: SidebarMenuButtonVariant;
		blockStyle: keyof ActiveTheme['blocks'];
	};
	const tools = [
		{ name: 'Match', url: '/match', icon: ScanSearch, color: 'red', blockStyle: 'assertion' },
		{
			name: 'Substitution',
			url: '/substitution',
			icon: Replace,
			color: 'yellow',
			blockStyle: 'stub'
		},
		{
			name: 'Extraction',
			url: '/extraction',
			icon: Funnel,
			color: 'green',
			blockStyle: 'character'
		},
		{ name: 'Pipeline', url: '/pipeline', icon: Workflow, color: 'cyan', blockStyle: 'atom' },
		'separator',
		{ name: 'Explore', url: '/explore', icon: Telescope, color: 'blue', blockStyle: 'flag' },
		{
			name: 'My Library',
			url: '/library',
			icon: Library,
			color: 'magenta',
			blockStyle: 'regex_def'
		}
	] as const satisfies readonly (ITool | 'separator')[];

	let currentToolName = $derived.by(() => {
		for (const tool of tools) {
			if (tool !== 'separator' && toolIsActive(tool)) return tool.name;
		}
		return 'RegExtra';
	});

	function closeMobileMenu() {
		sidebar.setOpenMobile(false);
	}

	function showThemeSettings() {
		closeMobileMenu();
		openThemeSettings();
	}

	async function signOut() {
		const response = await fetch('/api/login', { method: 'DELETE' });
		if (response.ok) {
			// Logout happened server-side, so tell the client session store to reload.
			await $session.refetch();
			goto(resolve('/'));
		} else {
			const { message } = await response.json();
			alert(message);
		}
	}

	function toolIsActive(tool: ITool) {
		const route = page.route.id;
		return route === tool.url || (route?.startsWith(`${tool.url}/`) ?? false);
	}

	function toolStyle(tool: ITool) {
		if (!toolTheme) return undefined;
		const colors = toolTheme.accents?.colors ?? toolTheme.blocks;
		const text = toolTheme.accents?.text ?? toolTheme.blockText;
		return `--tool-background: ${colors[tool.blockStyle]}; --tool-foreground: ${text};`;
	}
</script>

<header class="flex items-center gap-3 border-b border-border px-3 py-2 md:hidden">
	<Sidebar.Trigger label="Menu" variant="outline" class="min-h-11" />
	<span class="truncate font-semibold">{currentToolName}</span>
</header>

<Sidebar.Root collapsible="icon">
	<Sidebar.Header class="flex-row items-center justify-between px-3 md:hidden">
		<span class="font-semibold">Tools</span>
		<Button variant="ghost" size="sm" class="min-h-11" onclick={closeMobileMenu}>Close</Button>
	</Sidebar.Header>
	<Sidebar.Content>
		<Sidebar.Group>
			<!-- <Sidebar.GroupLabel>Application</Sidebar.GroupLabel> -->
			<Sidebar.Menu>
				{#each tools as tool (tool)}
					{#if tool === 'separator'}
						<Sidebar.Separator></Sidebar.Separator>
					{:else}
						<Sidebar.MenuItem>
							<Sidebar.MenuButton
								variant={tool.color}
								class="max-md:min-h-11"
								isActive={toolIsActive(tool)}
								tooltipContent={tool.name}
							>
								{#snippet child({ props })}
									{@const Icon = tool.icon}

									<a
										class="text-inherit"
										href={resolve(tool.url)}
										{...props}
										onclick={closeMobileMenu}
										data-themed-tool={toolTheme ? '' : undefined}
										data-accent-tool={toolTheme?.accents ? '' : undefined}
										style={toolStyle(tool)}
									>
										<Icon class="stroke-inherit" />
										<span class="text-inherit">{tool.name}</span>
									</a>
								{/snippet}
							</Sidebar.MenuButton>
						</Sidebar.MenuItem>
					{/if}
				{/each}
			</Sidebar.Menu>
		</Sidebar.Group>
	</Sidebar.Content>

	<!-- TODO: Obviously, make this know if the user is logged in or not. -->
	<Sidebar.Footer>
		<Sidebar.Menu>
			<Sidebar.MenuItem>
				<Sidebar.MenuButton
					tooltipContent="Theme settings"
					class="max-md:min-h-11"
					onclick={showThemeSettings}
				>
					<Palette />
					<span>Theme settings</span>
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
			<Sidebar.MenuItem>
				{#if $session?.data?.user}
					<AccountInfo {session} />
				{:else}
					<Sidebar.MenuButton class="max-md:min-h-11" onclick={() => goto(resolve('/login'))}>
						<User /> Login
					</Sidebar.MenuButton>
				{/if}
			</Sidebar.MenuItem>
		</Sidebar.Menu>
	</Sidebar.Footer>
	<Sidebar.Rail />
</Sidebar.Root>

<style>
	a:not([data-themed-tool]) {
		color: var(--blockly-block-text, #1a1b26);
		stroke: currentColor;
	}

	a:not([data-themed-tool], [data-active]):active {
		color: white;
	}

	a[data-themed-tool] {
		background-color: var(--tool-background);
		color: var(--tool-foreground);
		stroke: currentColor;
	}

	a[data-themed-tool][data-active] {
		--tw-ring-color: var(--tool-foreground);
	}

	a[data-themed-tool]:not([data-accent-tool]):hover {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}

	a[data-themed-tool]:not([data-accent-tool]):active {
		outline-width: 3px;
	}

	a[data-accent-tool]:hover {
		background-color: color-mix(in srgb, var(--tool-background) 87%, var(--tool-hover-tint, white));
	}

	:global(:root[data-theme-scheme='light']) a[data-accent-tool] {
		--tool-hover-tint: black;
	}
</style>
