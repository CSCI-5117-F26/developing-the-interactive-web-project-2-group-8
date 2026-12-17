<script lang="ts">
	import RegexToolPage from '#lib/components/RegexToolPage.svelte';

	function modifier(regex: RegExp, input: string, mod: string) {
		if (regex.global) return input.replaceAll(regex, mod);
		else return input.replace(regex, mod);
	}
</script>

<RegexToolPage tool="Substitution" {modifier} />
