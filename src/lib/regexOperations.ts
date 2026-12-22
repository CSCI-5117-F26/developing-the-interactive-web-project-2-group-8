// Regex logic shared by the substitution, extraction and pipeline pages.

// Compile generated code such as `/a+/g`. Throws a SyntaxError if the pattern or flags are invalid.
export function compileRegexCode(code: string): RegExp {
	if (code.startsWith('/')) {
		const closingSlash = code.lastIndexOf('/');
		if (closingSlash > 0) {
			return new RegExp(code.slice(1, closingSlash), code.slice(closingSlash + 1));
		}
	}
	return new RegExp(code);
}

// Same as compileRegexCode, but falls back to an empty regex while the code is invalid.
export function parseRegexCode(code: string): RegExp {
	try {
		return compileRegexCode(code);
	} catch {
		return new RegExp('');
	}
}

const TEMPLATE_ESCAPES: Record<string, string> = { n: '\n', t: '\t', r: '\r', '\\': '\\' };

// Template box = single-line input, so let users type \n, \t, \r and \\.
// Any other backslash is kept as written.
export function decodeTemplateEscapes(template: string): string {
	return template.replace(/\\([ntr\\])/g, (_, char: string) => TEMPLATE_ESCAPES[char]);
}

// Replace every match (or only the first, without the g flag) with the replacement string.
export function substituteMatches(regex: RegExp, input: string, replacement: string): string {
	replacement = decodeTemplateEscapes(replacement);
	if (regex.global) return input.replaceAll(regex, replacement);
	return input.replace(regex, replacement);
}

// Keep only the matches, each written out using the template ($&, $1, $<name>, ...).
export function extractMatches(regex: RegExp, input: string, template: string): string {
	template = decodeTemplateEscapes(template);
	const matches = regex.global
		? [...input.matchAll(regex)]
		: [input.match(regex)].filter((match): match is RegExpMatchArray => match !== null);

	const extracted = matches.map((match) =>
		template.replace(/\$(\$|&|`|'|<[^>]+>|\d{1,2})/g, (token, specifier: string) => {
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
