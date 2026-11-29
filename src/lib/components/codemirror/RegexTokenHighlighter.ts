import { type Extension } from '@codemirror/state';
import { Decoration, ViewPlugin, type DecorationSet, type EditorView } from '@codemirror/view';
import { createWhitespaceDecorations } from './WhitespaceWidget';

function compileTokenPattern(regexInput: string | RegExp): RegExp | null {
	let source: string;
	let flags: string;

	if (regexInput instanceof RegExp) {
		source = regexInput.source;
		flags = regexInput.flags;
	} else {
		const literal = /^\/([\s\S]*)\/([a-z]*)$/.exec(regexInput.trim());
		source = literal ? literal[1] : regexInput;
		flags = literal ? literal[2] : '';
	}

	if (!source) {
		return null;
	}

	return new RegExp(source, flags);
}

function createTokenDecorations(view: EditorView, pattern: RegExp | null): DecorationSet {
	const decorations = [];
	const text = view.state.doc.toString();
	const matcher = pattern && new RegExp(pattern.source, pattern.flags);
	const matches = matcher
		? matcher.global
			? text.matchAll(matcher)
			: [matcher.exec(text)].filter((match) => match !== null)
		: [];
	const matchedWhitespacePositions = new Set<number>();
	const linesWithMatchedNewlines = new Set<number>();
	const whitespace = /\s/;

	for (const match of matches) {
		const from = match.index;
		if (from !== undefined && match[0].length > 0) {
			const to = from + match[0].length;
			let segmentFrom = from;

			for (let offset = 0; offset < match[0].length; offset++) {
				const character = match[0][offset];
				if (!whitespace.test(character)) {
					continue;
				}

				const position = from + offset;
				if (position > segmentFrom) {
					decorations.push(
						Decoration.mark({ class: 'cm-regex-token' }).range(segmentFrom, position)
					);
				}

				if (character === '\n') {
					linesWithMatchedNewlines.add(view.state.doc.lineAt(position).from);
				} else {
					matchedWhitespacePositions.add(position);
				}
				segmentFrom = position + 1;
			}

			if (segmentFrom < to) {
				decorations.push(Decoration.mark({ class: 'cm-regex-token' }).range(segmentFrom, to));
			}
		}
	}

	decorations.push(...createWhitespaceDecorations(view, matchedWhitespacePositions));

	for (const lineFrom of linesWithMatchedNewlines) {
		decorations.push(Decoration.line({ class: 'cm-regex-token-eol' }).range(lineFrom));
	}

	return Decoration.set(decorations, true);
}

export function regexTokenHighlighter(regexInput: string | RegExp): Extension {
	const pattern = compileTokenPattern(regexInput);

	return ViewPlugin.fromClass(
		class {
			decorations: DecorationSet;

			constructor(view: EditorView) {
				this.decorations = createTokenDecorations(view, pattern);
			}

			update(update: { docChanged: boolean; viewportChanged: boolean; view: EditorView }) {
				if (update.docChanged || update.viewportChanged) {
					this.decorations = createTokenDecorations(update.view, pattern);
				}
			}
		},
		{
			decorations: (plugin) => plugin.decorations
		}
	);
}
