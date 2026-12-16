<script lang="ts">
	import { resolve } from '$app/paths';
	import Login from '#lib/components/Login/Login.svelte';
</script>

<div class="flex min-h-svh flex-col items-center justify-center gap-6 px-6 py-12">
	<h1 class="text-2xl font-semibold text-primary-foreground">Log in to RegExtra</h1>
	<Login callback="/match" class="flex w-full justify-center" />
	<a href={resolve('/match')} class="text-sm underline">Back to Match</a>
</div>
