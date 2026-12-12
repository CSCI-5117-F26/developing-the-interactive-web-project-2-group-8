const setupGuides = 'https://corvus-oss.org/Corvus.Regex.Ecma262/getting-started';
const utf8 = new TextEncoder();

function quoteString(text: string, escapeStyle: 'hex' | 'unicode', extraEscapes = ''): string {
	let result = '"';
	for (const character of text) {
		const code = character.charCodeAt(0);
		if (character === '"' || character === '\\' || extraEscapes.includes(character)) {
			result += `\\${character}`;
		} else if (code < 32 || code === 127) {
			const hex = code.toString(16);
			result += escapeStyle === 'hex' ? `\\x${hex.padStart(2, '0')}` : `\\u{${hex}}`;
		} else {
			result += character;
		}
	}
	return result + '"';
}

function quoteC(text: string): string {
	let result = '"';
	for (const byte of utf8.encode(text)) {
		const character = String.fromCharCode(byte);
		if (byte < 32 || byte > 126) {
			result += `\\${byte.toString(8).padStart(3, '0')}`;
		} else if (character === '"' || character === '\\' || character === '?') {
			result += `\\${character}`;
		} else {
			result += character;
		}
	}
	return result + '"';
}

function fortranPatternAssignments(text: string): string {
	const parts: string[] = [];
	let literal = '';

	for (const byte of utf8.encode(text)) {
		if (byte < 32 || byte > 126 || byte === 92) {
			if (literal) parts.push(`'${literal}'`);
			literal = '';
			parts.push(`achar(${byte})`);
			continue;
		}

		const character = String.fromCharCode(byte);
		literal += character === "'" ? "''" : character;
		if (literal.length >= 40) {
			parts.push(`'${literal}'`);
			literal = '';
		}
	}

	if (literal || parts.length === 0) parts.push(`'${literal}'`);
	return parts
		.map((part, index) => `  pattern = ${index > 0 ? 'pattern // ' : ''}${part}`)
		.join('\n');
}

function pascalPatternAssignments(text: string): string {
	const parts = text.match(/\p{Cc}|[^\p{Cc}]{1,48}/gu) ?? [''];
	return parts
		.map((part, index) => {
			const value = /\p{Cc}/u.test(part)
				? `#${part.charCodeAt(0)}`
				: `'${part.replaceAll("'", "''")}'`;
			return `  Pattern := ${index > 0 ? 'Pattern + ' : ''}${value};`;
		})
		.join('\n');
}

// https://corvus-oss.org/Corvus.Regex.Ecma262/getting-started/index.html
const snippets = {
	JavaScript: (pattern, flags) => `const regex = new RegExp(${pattern}, ${flags});`,
	C: (pattern, flags) => `// Set up Corvus and link its C library: ${setupGuides}/c.html
#include <stdio.h>
#include "corvus_regex_ecma262.h"

int main(void) {
    const char pattern[] = ${pattern};
    const char flags[] = ${flags};
    cre_regex *regex = NULL;

    if (cre_regex_new(pattern, sizeof pattern - 1, flags, sizeof flags - 1, &regex) != CRE_OK) {
        fputs("Could not compile regex.\\n", stderr);
        return 1;
    }

    cre_regex_free(regex);
    return 0;
}`,
	'C++': (pattern, flags) => `// Set up the C++20 Corvus binding: ${setupGuides}/cpp.html
#include <string_view>
#include <corvus/regex_ecma262.hpp>

int main() {
    using namespace std::literals::string_view_literals;
    corvus::ecma262::regex regex(${pattern}sv, ${flags}sv);
}`,
	'C#': (pattern, flags) => `// Install with dotnet add package Corvus.Regex.Ecma262
using Corvus.Ecma262.RegularExpressions;

var regex = new Regex(${pattern}, ${flags});`,
	Fortran: (pattern, flags) => `! Fortran setup: ${setupGuides}/fortran.html
program regex_example
  use corvus_regex_ecma262
  implicit none
  type(regex_t) :: regex
  character(len=:), allocatable :: pattern

${pattern}
  call regex%compile(pattern, ${flags})
end program regex_example`,
	Go: (pattern, flags) => `// Install with go get github.com/corvus-dotnet/corvus-regex-ecma262-go
package main

import (
    "fmt"

    ecmaregex "github.com/corvus-dotnet/corvus-regex-ecma262-go"
)

func main() {
    regex := ecmaregex.MustCompile(${pattern}, ${flags})
    fmt.Println(regex.MatchString("example input"))
}`,
	Java: (pattern, flags) => `// Add io.github.corvus-dotnet:corvus-regex-ecma262 from Maven Central.
import io.github.corvusdotnet.regex.ecma262.Regex;

class RegExtraExample {
    public static void main(String[] args) {
        Regex regex = Regex.compile(${pattern}, ${flags});
    }
}`,
	Julia: (pattern, flags) => `# Install once with using Pkg; Pkg.add("CorvusRegexECMA262")
using CorvusRegexECMA262

regex = EcmaRegex(${pattern}, ${flags})`,
	'Object Pascal': (pattern, flags) => `// Object Pascal setup: ${setupGuides}/pascal.html
program RegExtraExample;
{$IFDEF FPC}{$MODE DELPHI}{$CODEPAGE UTF8}{$ENDIF}{$H+}

uses
  Corvus.Ecma262.RegularExpressions;

var
  Pattern: UnicodeString;
  Regex: IEcmaRegex;
begin
${pattern}
  Regex := CompileEcmaRegex(Pattern, ${flags});
end.`,
	OCaml: (pattern, flags) => `(* Add corvus-regex-ecma262 with opam and in your dune libraries. *)
let regex = Corvus_regex_ecma262.compile_exn ~flags:${flags} ${pattern}`,
	PHP: (pattern, flags) => `<?php
// Install with pie install corvus-dotnet/corvus-regex-ecma262
use Corvus\\RegexEcma262\\Regex;

$regex = new Regex(${pattern}, ${flags});`,
	Python: (pattern, flags) => `# Install with python -m pip install corvus-regex-ecma262
import corvus_regex_ecma262 as ecma

regex = ecma.compile(${pattern}, ${flags})`,
	R: (pattern, flags) => `# Install once with install.packages("corvusregexecma262",
#   repos = c("https://corvus-dotnet.r-universe.dev", "https://cloud.r-project.org"))
library(corvusregexecma262)

regex <- ecma_regex(${pattern}, ${flags})`,
	Ruby: (pattern, flags) => `# Install with gem install corvus_regex_ecma262
require "corvus_regex_ecma262"

regex = CorvusRegexEcma262.compile(${pattern}, ${flags})`,
	Rust: (pattern, flags) => `// Install with cargo add corvus-regex-ecma262
use corvus_regex_ecma262::Regex;

fn main() {
    let regex = Regex::new(${pattern}, ${flags})
        .expect("Could not compile regex");
}`,
	Swift: (pattern, flags) => `// Swift setup: ${setupGuides}/swift.html
import CorvusRegexEcma262

let regex = try CorvusRegexEcma262.Regex(${pattern}, flags: ${flags})`
} satisfies Record<string, (pattern: string, flags: string) => string>;

export type RegexExportLanguage = keyof typeof snippets;
export const corvusExportLanguages = (Object.keys(snippets) as RegexExportLanguage[]).filter(
	(language) => language !== 'JavaScript'
);

const formatters: Partial<Record<RegexExportLanguage, (pattern: string) => string>> = {
	C: quoteC,
	'C++': quoteC,
	Fortran: fortranPatternAssignments,
	Julia: (pattern) => JSON.stringify(pattern).replaceAll('$', '\\$'),
	'Object Pascal': pascalPatternAssignments,
	OCaml: (pattern) => quoteString(pattern, 'hex'),
	PHP: (pattern) => quoteString(pattern, 'hex', '$'),
	Ruby: (pattern) => quoteString(pattern, 'hex', '#'),
	Rust: (pattern) => quoteString(pattern, 'unicode'),
	Swift: (pattern) => quoteString(pattern, 'unicode')
};

export function createRegexSnippet(pattern: string, flags: string, language: RegexExportLanguage) {
	new RegExp(pattern, flags);

	const formatPattern = formatters[language] ?? JSON.stringify;
	const quotedFlags = language === 'Object Pascal' ? `'${flags}'` : JSON.stringify(flags);
	return snippets[language](formatPattern(pattern), quotedFlags);
}
