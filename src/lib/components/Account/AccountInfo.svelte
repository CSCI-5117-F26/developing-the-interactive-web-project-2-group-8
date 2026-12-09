<script lang="ts">
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.ts';
	import * as Avatar from '#lib/components/ui/avatar/index.ts';
	import * as Sidebar from '#lib/components/ui/sidebar/index.ts';
	import { sidebarMenuButtonVariants } from '../ui/sidebar/sidebar-menu-button.svelte';
	import { cn } from '#lib/utils.js';

	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';

	import { User, LogOut, PenLine, Trash, type LucideIcon } from '@lucide/svelte';
	import RenameAccountPopup from './RenameAccountPopup.svelte';
	import DeleteAccountPopup from './DeleteAccountPopup.svelte';

	let { session, bottomNav = false } = $props();

	console.log(session);

	let renameOpen = $state(false);
	let deleteOpen = $state(false);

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

<DropdownMenu.Root>
	{#if bottomNav}
		<DropdownMenu.Trigger
			class={cn(
				sidebarMenuButtonVariants({ variant: 'default' }),
				'aspect-square h-auto w-auto max-w-16 flex-1 flex-col items-center justify-center gap-1 border-2 border-transparent text-center text-[10px] font-medium data-open:bg-sidebar-accent'
			)}
		>
			<Avatar.Root class="size-8 rounded-full sm:size-8">
				<Avatar.Fallback>{$session.data.user.name[0]}</Avatar.Fallback>
			</Avatar.Root>
			<span class="hidden sm:inline">Account</span>
		</DropdownMenu.Trigger>
	{:else}
		<DropdownMenu.Trigger class="max-w-36">
			<Sidebar.MenuButton size="lg">
				<Avatar.Root class="size-8 rounded-lg">
					<Avatar.Fallback>{$session.data.user.name[0]}</Avatar.Fallback>
				</Avatar.Root>
				<div class="flex-1 text-left text-sm leading-tight">
					<span class="truncate font-medium">{$session.data.user.name}</span>
					<span class="truncate text-xs">{$session.data.user.email}</span>
				</div>
			</Sidebar.MenuButton>
		</DropdownMenu.Trigger>
	{/if}
	<DropdownMenu.Content side="left" align="end" class="min-w-56">
		<DropdownMenu.Label>
			<div style="display: flex; gap: 8px;">
				<Avatar.Root class="size-8 rounded-lg">
					<Avatar.Fallback>{$session.data.user.name[0]}</Avatar.Fallback>
				</Avatar.Root>
				<div class="text-left text-sm leading-tight">
					<span class="truncate font-medium">{$session.data.user.name}</span>
					<div></div>
					<span class="truncate text-xs">{$session.data.user.email}</span>
				</div>
			</div>
		</DropdownMenu.Label>
		<DropdownMenu.Separator />
		<DropdownMenu.Item
			onSelect={() => {
				renameOpen = true;
			}}
		>
			<PenLine /> Change Name
		</DropdownMenu.Item>
		<DropdownMenu.Separator />
		<DropdownMenu.Item onSelect={signOut}>
			<LogOut /> Log Out
		</DropdownMenu.Item>
		<DropdownMenu.Item
			onSelect={() => {
				deleteOpen = true;
			}}
			variant="destructive"
		>
			<Trash /> Delete Account
		</DropdownMenu.Item>
	</DropdownMenu.Content>
</DropdownMenu.Root>

<RenameAccountPopup bind:open={renameOpen} {session} />
<DeleteAccountPopup bind:open={deleteOpen} {session} />
