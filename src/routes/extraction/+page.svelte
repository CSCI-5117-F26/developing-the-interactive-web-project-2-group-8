<script lang="ts">
	import RegexToolPage from '#lib/components/RegexToolPage.svelte';

	function modifier(regex: RegExp, input: string, mod: string) {
		const matches = regex.global
			? [...input.matchAll(regex)]
			: [input.match(regex)].filter((match): match is RegExpMatchArray => match !== null);

		const extracted = matches.map((match) =>
			mod.replace(/\$(\$|&|`|'|<[^>]+>|\d{1,2})/g, (token, specifier: string) => {
				if (specifier === '$') return '$';
				if (specifier === '&') return match[0];
				if (specifier === '`') return input.slice(0, match.index ?? 0);
				if (specifier === "'") {
					return input.slice((match.index ?? 0) + match[0].length);
				}

				if (specifier.startsWith('<')) {
					const name = specifier.slice(1, -1);
					return match.groups && Object.hasOwn(match.groups, name)
						? (match.groups[name] ?? '')
						: token;
				}

				const groupNumber = Number(specifier);
				if (groupNumber > 0 && groupNumber < match.length) {
					return match[groupNumber] ?? '';
				}

				if (specifier.length === 2) {
					const firstDigit = Number(specifier[0]);
					if (firstDigit > 0 && firstDigit < match.length) {
						return `${match[firstDigit] ?? ''}${specifier[1]}`;
					}
				}

				return token;
			})
		);

		return extracted.join('');
	}
</script>

<RegexToolPage tool="Extraction" {modifier} />
