<script lang="ts">
	import RegexToolPage from '#lib/components/RegexToolPage.svelte';
	import { substituteMatches } from '#lib/regexOperations.ts';
</script>

<RegexToolPage tool="Substitution" modifier={substituteMatches} />
