<script lang="ts">
	import RegexEditorPanes from '#lib/components/RegexEditorPanes.svelte';
	import SubstitutionTextAreaContainer from '#lib/components/SubstitutionTextAreaContainer.svelte';

	let { paneSize }: { paneSize: number } = $props();

	let codeOutput: string = $state('//');
	let value: string = $state('');

	let regexInput = $derived.by(() => {
		try {
			if (codeOutput.startsWith('/')) {
				const closingSlash = codeOutput.lastIndexOf('/');
				if (closingSlash > 0) {
					const pattern = codeOutput.slice(1, closingSlash);
					const flags = codeOutput.slice(closingSlash + 1);
					return new RegExp(pattern, flags);
				}
			}

			return new RegExp(codeOutput);
		} catch {
			return new RegExp('');
		}
	});

	let modifier = (input: string, mod: string) => {
		const matches = regexInput.global
			? [...input.matchAll(regexInput)]
			: [input.match(regexInput)].filter((match): match is RegExpMatchArray => match !== null);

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
	};
</script>

<RegexEditorPanes bind:codeOutput bind:regexInput bind:value>
	{#snippet output()}
		<SubstitutionTextAreaContainer {modifier} bind:value />
	{/snippet}
</RegexEditorPanes>
