<script lang="ts">
	import RegexToolPage from '#lib/components/RegexToolPage.svelte';
	import { extractMatches } from '#lib/regexOperations.ts';
</script>

<RegexToolPage tool="Extraction" modifier={extractMatches} />
