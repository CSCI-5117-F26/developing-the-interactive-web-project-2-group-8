<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import Login from '#lib/components/Login/Login.svelte';
</script>

<div class="flex min-h-svh items-center justify-center px-4 pt-18 pb-6">
	<Login
		class="w-full max-w-md"
		onSuccess={() => goto(resolve('/match'), { refreshAll: true, replaceState: true })}
	>
		{#snippet footer()}
			<Button href={resolve('/match')} variant="outline" class="max-sm:min-h-11">
				Continue as guest
			</Button>
		{/snippet}
	</Login>
</div>
