<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<section class="mx-auto flex w-full max-w-2xl flex-col gap-4 p-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<h1 class="text-xl font-semibold">Public regexes</h1>
		<form method="GET" action={resolve('/explore')} class="flex items-end gap-2">
			<label class="flex flex-col gap-1 text-sm">
				Entries shown
				<select name="limit" class="h-8 rounded border border-input bg-background px-2">
					{#each data.limitOptions as limit (limit)}
						<option value={limit} selected={limit === data.limit}>{limit}</option>
					{/each}
				</select>
			</label>
			<Button variant="outline" size="sm" type="submit">Apply</Button>
		</form>
	</div>

	{#if data.regexes.length === 0}
		<p class="text-sm text-muted-foreground">No public regexes have been published yet.</p>
	{:else}
		<ul class="flex flex-col gap-3">
			{#each data.regexes as regex (regex.id)}
				<li class="flex min-w-0 flex-col gap-2 rounded-md border p-3">
					<h2 class="font-semibold wrap-anywhere">{regex.name}</h2>
					<code
						class="block min-w-0 rounded bg-muted px-2 py-1 text-sm wrap-anywhere whitespace-pre-wrap"
						>/{regex.pattern}/{regex.flags}</code
					>
				</li>
			{/each}
		</ul>
	{/if}
</section>
