<script lang="ts">
	import * as Sidebar from '#lib/components/ui/sidebar/index.ts';
	import * as BottomNav from '#lib/components/ui/bottom-nav/index.ts';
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

	const session = authClient.useSession();
	const readTheme = getContext<(() => ActiveTheme) | undefined>(themeContext);
	let activeTheme = $derived(readTheme?.());
	let toolTheme = $derived(activeTheme?.id === 'tokyo-night' ? undefined : activeTheme);

	type ITool = {
		name: string;
		url: '/match' | '/substitution' | '/extraction' | '/pipeline' | '/explore' | '/library';
		icon: LucideIcon;
		color: SidebarMenuButtonVariant;
		blockStyle: keyof ActiveTheme['blocks'];
	};
	type ISeperator = 'seperator';
	const tools: (ITool | ISeperator)[] = [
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
		'seperator',
		{ name: 'Explore', url: '/explore', icon: Telescope, color: 'blue', blockStyle: 'flag' },
		{
			name: 'My Library',
			url: '/library',
			icon: Library,
			color: 'magenta',
			blockStyle: 'regex_def'
		}
	];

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
		return `--tool-background: ${toolTheme.blocks[tool.blockStyle]}; --tool-foreground: ${toolTheme.blockText};`;
	}
</script>

<Sidebar.Root collapsible="icon">
	<!-- <Sidebar.Header> -->
	<!-- </Sidebar.Header> -->
	<Sidebar.Content>
		<Sidebar.Group>
			<!-- <Sidebar.GroupLabel>Application</Sidebar.GroupLabel> -->
			<Sidebar.Menu>
				{#each tools as tool (tool)}
					{#if tool === 'seperator'}
						<Sidebar.Separator></Sidebar.Separator>
					{:else}
						<Sidebar.MenuItem>
							<Sidebar.MenuButton
								variant={tool.color}
								isActive={toolIsActive(tool)}
								tooltipContent={tool.name}
							>
								{#snippet child({ props })}
									{@const Icon = tool.icon}

									<a
										class="text-inherit"
										href={resolve(tool.url)}
										{...props}
										data-themed-tool={toolTheme ? '' : undefined}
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
				<Sidebar.MenuButton tooltipContent="Theme settings" onclick={openThemeSettings}>
					<Palette />
					<span>Theme settings</span>
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
			<Sidebar.MenuItem>
				{#if $session?.data?.user}
					<AccountInfo {session} />
				{:else}
					<Sidebar.MenuButton onclick={() => goto(resolve('/login'))}>
						<User /> Login
					</Sidebar.MenuButton>
				{/if}
			</Sidebar.MenuItem>
		</Sidebar.Menu>
	</Sidebar.Footer>
	<Sidebar.Rail />
</Sidebar.Root>

<BottomNav.Root class="order-2 mt-auto flex-none md:hidden">
	{#each tools as tool (tool)}
		{#if tool !== 'seperator'}
			{@const Icon = tool.icon}
			<BottomNav.Item
				href={resolve(tool.url)}
				variant={tool.color}
				isActive={toolIsActive(tool)}
				data-themed-tool={toolTheme ? '' : undefined}
				style={toolStyle(tool)}
			>
				<Icon class="size-5 stroke-inherit" />
				<span class="hidden sm:inline">{tool.name}</span>
			</BottomNav.Item>
		{/if}
	{/each}
	{#if $session?.data?.user}
		<AccountInfo {session} bottomNav />
	{:else}
		<BottomNav.Item href={resolve('/login')} variant="default">
			<User class="size-5" />
			<span class="hidden sm:inline">Login</span>
		</BottomNav.Item>
	{/if}
</BottomNav.Root>

<style>
	:global(a[data-themed-tool]) {
		background-color: var(--tool-background);
		color: var(--tool-foreground);
		stroke: currentColor;
	}

	:global(a[data-themed-tool]):hover {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}

	:global(a[data-themed-tool]):active {
		outline-width: 3px;
	}
</style>
