import { type Extension, type Range } from '@codemirror/state';
import {
	Decoration,
	ViewPlugin,
	WidgetType,
	type EditorView,
	type DecorationSet
} from '@codemirror/view';

class WhitespaceWidget extends WidgetType {
	constructor(readonly highlighted = false) {
		super();
	}

	toDOM(): HTMLElement {
		const marker = document.createElement('span');
		marker.textContent = '\u2022';
		marker.setAttribute('aria-hidden', 'true');
		marker.style.opacity = this.highlighted ? '1' : '0.5';
		marker.style.pointerEvents = 'none';
		if (this.highlighted) {
			marker.className = 'cm-regex-token';
		}
		return marker;
	}

	eq(other: WidgetType): boolean {
		return other instanceof WhitespaceWidget && this.highlighted === other.highlighted;
	}

	ignoreEvent(): boolean {
		return true;
	}
}

const whitespaceWidget = new WhitespaceWidget();
const highlightedWhitespaceWidget = new WhitespaceWidget(true);

function createWhitespaceRanges(
	view: EditorView,
	highlightedPositions: ReadonlySet<number>
): Range<Decoration>[] {
	const decorations: Range<Decoration>[] = [];
	const { doc } = view.state;

	for (const { from, to } of view.visibleRanges) {
		const firstLine = doc.lineAt(from).number;
		const lastLine = doc.lineAt(to).number;

		for (let lineNumber = firstLine; lineNumber <= lastLine; lineNumber++) {
			const line = doc.line(lineNumber);

			// i use REGEX to match the REGEX
			const whitespace = /\s/g;
			let match: RegExpExecArray | null;

			while ((match = whitespace.exec(line.text)) !== null) {
				const position = line.from + match.index;
				const widget = highlightedPositions.has(position)
					? highlightedWhitespaceWidget
					: whitespaceWidget;
				decorations.push(Decoration.replace({ widget }).range(position, position + 1));
			}
		}
	}

	return decorations;
}

export function createWhitespaceDecorations(
	view: EditorView,
	highlightedPositions: ReadonlySet<number>
): Range<Decoration>[] {
	return createWhitespaceRanges(view, highlightedPositions);
}

export const viewWhitespace: Extension = ViewPlugin.fromClass(
	class {
		decorations: DecorationSet;

		constructor(view: EditorView) {
			this.decorations = Decoration.set(createWhitespaceRanges(view, new Set()), true);
		}

		update(update: { docChanged: boolean; viewportChanged: boolean; view: EditorView }) {
			if (update.docChanged || update.viewportChanged) {
				this.decorations = Decoration.set(createWhitespaceRanges(update.view, new Set()), true);
			}
		}
	},
	{
		decorations: (plugin) => plugin.decorations
	}
);
