<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button';
</script>

<div
	class="mx-auto flex min-h-svh max-w-xl flex-col items-center justify-center gap-4 px-6 py-12 text-center"
>
	<h1 class="text-4xl font-semibold text-primary-foreground">RegExtra</h1>
	<p>
		Build regular expressions with blocks, test them on your text, and save them to your library.
	</p>
	<Button href={resolve('/login')} variant="outline">Login</Button>
</div>
