<script lang="ts">
	import * as Sidebar from '#lib/components/ui/sidebar/index.ts';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';
	import * as BottomNav from '#lib/components/ui/bottom-nav/index.ts';

	import {
		Funnel,
		Library,
		Plus,
		Replace,
		ScanSearch,
		setLucideProps,
		Telescope,
		User,
		Workflow,
		type LucideIcon
	} from '@lucide/svelte';
	import type { Component } from 'svelte';
	import SidebarGroup from './ui/sidebar/sidebar-group.svelte';
	import { Header } from './ui/sheet';
	import AccountInfo from './Account/AccountInfo.svelte';
	import type { SidebarMenuButtonVariant } from './ui/sidebar/sidebar-menu-button.svelte';
	import { authClient } from '#lib/auth.client.ts';
	import { Button } from './ui/button';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	const session = authClient.useSession();

	type ITool = {
		name: string;
		url: string;
		icon: LucideIcon;
		color: SidebarMenuButtonVariant;
	};
	type ISeperator = 'seperator';
	const tools: (ITool | ISeperator)[] = [
		{ name: 'Match', url: 'match', icon: ScanSearch, color: 'red' },
		{ name: 'Substitution', url: 'substitution', icon: Replace, color: 'yellow' },
		{ name: 'Extraction', url: 'extraction', icon: Funnel, color: 'green' },
		{ name: 'Pipeline', url: 'pipeline', icon: Workflow, color: 'cyan' },
		'seperator',
		{ name: 'Explore', url: 'explore', icon: Telescope, color: 'blue' },
		{ name: 'My Library', url: 'library', icon: Library, color: 'magenta' }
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
								isActive={page.url.pathname === `/${tool.url}` ||
									page.url.pathname.startsWith(`/${tool.url}/`)}
								tooltipContent={tool.name}
							>
								{#snippet child({ props })}
									{@const Icon = tool.icon}

									<a class="text-inherit" href={tool.url} {...props}>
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
				{#if $session?.data?.user}
					<AccountInfo {session} />
				{:else}
					<Sidebar.MenuButton onclick={() => goto(resolve('/'))}>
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
			<BottomNav.Item href={tool.url} variant={tool.color}>
				<Icon class="size-5 stroke-inherit" />
				<span class="hidden sm:inline">{tool.name}</span>
			</BottomNav.Item>
		{/if}
	{/each}
	{#if $session?.data?.user}
		<AccountInfo {session} bottomNav />
	{:else}
		<BottomNav.Item href={resolve('/')} variant="default">
			<User class="size-5" />
			<span class="hidden sm:inline">Login</span>
		</BottomNav.Item>
	{/if}
</BottomNav.Root>

<style>
</style>
