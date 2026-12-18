<script lang="ts">
	import type { Snippet } from 'svelte';
	import { authClient } from '#lib/auth.client.ts';
	import * as Card from '#lib/components/ui/card/index.ts';
	import * as InputGroup from '#lib/components/ui/input-group/index.ts';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import { cn } from '#lib/utils.js';
	import { loadThemeSettings } from '#lib/themes.ts';
	import { toast } from 'svelte-sonner';

	let {
		onSuccess,
		class: className,
		footer
	}: {
		onSuccess?: () => void | Promise<void>;
		class?: string;
		footer?: Snippet;
	} = $props();

	let name = $state('');
	let email = $state('');
	let password = $state('');
	let create = $state(false);
	let pending = $state(false);
	let errorMessage = $state('');

	const session = authClient.useSession();

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (pending) return;

		const complete = onSuccess;
		const guestTheme = create ? loadThemeSettings() : undefined;
		const themeSettings =
			guestTheme && (guestTheme.selected !== 'tokyo-night' || guestTheme.savedThemes.length > 0)
				? guestTheme
				: undefined;
		const fallback = create ? 'Could not create your account.' : 'Could not log in.';
		pending = true;
		errorMessage = '';

		try {
			const response = await fetch(resolve('/api/login'), {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name, email, password, create, themeSettings })
			});
			const result = await response.json();
			if (!response.ok) {
				errorMessage =
					typeof result.message === 'string' && result.message ? result.message : fallback;
				return;
			}
			if (result.themeImported === false) {
				toast.error('Your account was created. Your guest themes are still saved in this browser.');
			}

			// Login happened server-side, so tell the client session store to reload.
			await $session.refetch();
			password = '';
<<<<<<< HEAD
			await complete?.();
			if (callback) {
<<<<<<< HEAD
				goto(resolve(callback as PathnameWithSearchOrHash));
=======
				goto(resolve(callback as PathnameWithSearchOrHash), { refreshAll: true });
>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
			}
		} else {
			const { message } = await response.json();
			alert(message);
=======
		} catch {
			errorMessage = fallback;
			return;
		} finally {
			pending = false;
>>>>>>> e85926b (finally finish theme polish)
		}
		await complete?.();
	}
</script>

<Card.Root size="sm" class={cn('w-full bg-popover text-popover-foreground', className)}>
	<Card.Header>
		<Card.Title class="text-base font-semibold">
			{create ? 'Create an account' : 'Log in to RegExtra'}
		</Card.Title>
		<Card.Description>Save your work and sync your themes with an account.</Card.Description>
	</Card.Header>
	<Card.Content>
		<form class="grid min-w-0 gap-4" onsubmit={submit}>
			{#if create}
				<div class="grid min-w-0 gap-2">
					<label for="sign-up-username" class="text-sm font-medium">Username</label>
					<InputGroup.Root class="min-w-0 bg-background max-sm:min-h-11 dark:bg-background">
						<InputGroup.Input
							id="sign-up-username"
							bind:value={name}
							autocomplete="username"
							maxlength={200}
							disabled={pending}
							required
						/>
					</InputGroup.Root>
				</div>
			{/if}
			<div class="grid min-w-0 gap-2">
				<label for="email" class="text-sm font-medium">Email</label>
				<InputGroup.Root class="min-w-0 bg-background max-sm:min-h-11 dark:bg-background">
					<InputGroup.Input
						id="email"
						bind:value={email}
						type="email"
						autocomplete="email"
						maxlength={200}
						disabled={pending}
						required
					/>
				</InputGroup.Root>
			</div>
			<div class="grid min-w-0 gap-2">
				<label for="password" class="text-sm font-medium">Password</label>
				<InputGroup.Root class="min-w-0 bg-background max-sm:min-h-11 dark:bg-background">
					<InputGroup.Input
						id="password"
						bind:value={password}
						type="password"
						autocomplete={create ? 'new-password' : 'current-password'}
						disabled={pending}
						required
					/>
				</InputGroup.Root>
			</div>
			{#if errorMessage}
				<p class="text-sm wrap-anywhere text-destructive">{errorMessage}</p>
			{/if}
			<div class="flex flex-wrap justify-between gap-2">
				<Button
					variant="outline"
					class="max-sm:min-h-11"
					disabled={pending}
					onclick={() => {
						create = !create;
						errorMessage = '';
					}}
				>
					{create ? 'Existing User' : 'Create New Account'}
				</Button>
				<div class="flex flex-wrap gap-2">
					{@render footer?.()}
					<Button
						type="submit"
						variant="secondary"
						class="border-border max-sm:min-h-11"
						disabled={pending}
					>
						{create ? 'Sign Up' : 'Log In'}
					</Button>
				</div>
			</div>
		</form>
	</Card.Content>
</Card.Root>
