import { RangeSetBuilder, StateEffect, type Extension } from '@codemirror/state';
import {
	Decoration,
	ViewPlugin,
	WidgetType,
	type DecorationSet,
	type EditorView,
	type ViewUpdate
} from '@codemirror/view';

type RegexMatch = {
	from: number;
	to: number;
	token: string;
	dark: boolean;
	groups: RegexCaptureGroup[];
};
type RegexCaptureGroup = { number: number; from: number; to: number };
type MatchRange = Pick<RegexMatch, 'from' | 'to'>;
type MatchRect = {
	left: number;
	right: number;
	top: number;
	bottom: number;
	color: string;
	start: boolean;
	end: boolean;
};

const setHoveredMatch = StateEffect.define<MatchRange | null>();
const matchColors = [
	['#7aa2f747', '#3457a447'],
	['#73daca47', '#2b9e8d47'],
	['#f7768e47', '#9b334647'],
	['#7dcfff47', '#387aa047'],
	['#e0af6847', '#9e723047'],
	['#bb9af747', '#40257147']
];

class EmptyMatchWidget extends WidgetType {
	toDOM(): HTMLElement {
		const marker = document.createElement('span');
		marker.className = 'cm-regex-empty-match';
		marker.setAttribute('aria-hidden', 'true');
		return marker;
	}

	eq(other: EmptyMatchWidget): boolean {
		return other instanceof EmptyMatchWidget;
	}

	ignoreEvent(): boolean {
		return true;
	}
}

<<<<<<< HEAD
// https://codemirror.net/examples/decoration/
const matchMark = Decoration.mark({ class: 'cm-regex-match' });

function createMatchDecorations(matches: RegexMatch[]): DecorationSet {
	const builder = new RangeSetBuilder<Decoration>();
	for (const match of matches) {
		if (match.from !== match.to) {
			builder.add(match.from, match.to, matchMark);
			continue;
		}
=======
function createEmptyMatchDecorations(matches: RegexMatch[]): DecorationSet {
	const builder = new RangeSetBuilder<Decoration>();
	const emptyMatches = matches
		.filter((match) => match.token.length === 0)
		.sort((a, b) => a.from - b.from);

	for (const match of emptyMatches) {
>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
		builder.add(
			match.from,
			match.from,
			Decoration.widget({
				widget: new EmptyMatchWidget(),
				side: -1
			})
		);
	}

	return builder.finish();
}

function findMatches(text: string, pattern: RegExp | null): RegexMatch[] {
	if (!pattern) {
		return [];
	}

	const matches = pattern
		? pattern.global
			? text.matchAll(pattern)
			: [pattern.exec(text)].filter((match) => match !== null)
		: [];
	const results: RegexMatch[] = [];

	for (const match of matches) {
		if (match.index === undefined) {
			continue;
		}

		var groups: RegexCaptureGroup[] = [];

		// basically, if there are several capture groups, `match[1]` should exist
		// in which case, we color
		if (match.length - 1) {
			for (var i = 1; i < match.length; i++) {
				var m = match[i];
				if (!m) continue;
				groups.push({
					number: i,
					from: match.index + match[0].indexOf(m),
					to: match.index + match[0].indexOf(m) + m.length
				});
			}
		}

		results.push({
			from: match.index,
			to: match.index + match[0].length,
			token: match[0],
			dark: results.length % 2 === 0,
			groups
		});
	}

	return results;
}

function highlightColorAt(match: RegexMatch, position: number): string {
	const group = match.groups
		.filter((candidate) => position >= candidate.from && position < candidate.to)
		.sort((a, b) => a.to - a.from - (b.to - b.from) || a.number - b.number)[0];
	return group
		? matchColors[(group.number - 1) % matchColors.length][match.dark ? 1 : 0]
		: matchColors[0][match.dark ? 1 : 0];
}

function isWithinRect(
	rect: { left: number; right: number; top: number; bottom: number } | null,
	x: number,
	y: number
): boolean {
	return rect !== null && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

function findMatchAtPosition(
	position: number,
	matches: RegexMatch[],
	character?: string
): RegexMatch | null {
	return (
		matches.find(
			(match) =>
				position >= match.from &&
				position < match.to &&
				(character === undefined || match.token[position - match.from] === character)
		) ?? null
	);
}

function findHoveredMatch(
	view: EditorView,
	target: EventTarget | null,
	x: number,
	y: number,
	matches: RegexMatch[]
): RegexMatch | null {
	const position = view.posAtCoords({ x, y });
	if (position !== null) {
		for (const charPosition of [position, position - 1]) {
			const match = findMatchAtPosition(charPosition, matches);
			if (match && isWithinRect(view.coordsForChar(charPosition), x, y)) {
				return match;
			}
		}
	}

	const targetElement =
		target instanceof Element ? target : target instanceof Node ? target.parentElement : null;
	const lineElement = targetElement?.closest('.cm-line');
	if (!lineElement || !view.contentDOM.contains(lineElement)) {
		return null;
	}

	const eolMarker = lineElement.querySelector<HTMLElement>('.cm-eol-marker');
	if (eolMarker && isWithinRect(eolMarker.getBoundingClientRect(), x, y)) {
		const markerPosition = view.posAtDOM(eolMarker);
		for (const charPosition of [markerPosition, markerPosition - 1]) {
			const match = findMatchAtPosition(charPosition, matches, '\n');
			if (match) {
				return match;
			}
		}
	}

	return null;
}

function drawHighlights(
	canvas: HTMLCanvasElement,
	context: CanvasRenderingContext2D,
	view: EditorView,
	matches: RegexMatch[],
	hoveredMatch: MatchRange | null
): void {
	const pixelRatio = window.devicePixelRatio || 1;
	const width = view.dom.clientWidth;
	const height = view.dom.clientHeight;
	canvas.width = Math.round(width * pixelRatio);
	canvas.height = Math.round(height * pixelRatio);
	canvas.style.width = `${width}px`;
	canvas.style.height = `${height}px`;
	context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
	context.clearRect(0, 0, width, height);

	const editorRect = view.dom.getBoundingClientRect();

	const eolRects = new Map<number, DOMRect>();
	for (const marker of view.dom.querySelectorAll<HTMLElement>('.cm-eol-marker')) {
		eolRects.set(view.posAtDOM(marker), marker.getBoundingClientRect());
	}
	const whitespaceRects = new Map<number, DOMRect>();
	for (const marker of view.dom.querySelectorAll<HTMLElement>('.cm-eol-marker')) {
		whitespaceRects.set(view.posAtDOM(marker), marker.getBoundingClientRect());
	}

	const drawSegment = (run: MatchRect) => {
		const x = run.left - editorRect.left;
		const y = run.top - editorRect.top;
		const segmentWidth = Math.max(run.right - run.left, 1);
		const segmentHeight = Math.max(run.bottom - run.top, 1);
		context.fillStyle = run.color;
		context.fillRect(x, y, segmentWidth, segmentHeight);
		context.fillStyle = run.color;
		context.fillRect(x, y + segmentHeight - 1, segmentWidth, 1);
		// if ( hovered ) {
		// 	context.fillRect( x, y, segmentWidth, 1 );
		// 	if ( start ) {
		// 		context.fillRect( x, y, 1, segmentHeight );
		// 	}
		// 	if ( end ) {
		// 		context.fillRect( x + segmentWidth - 1, y, 1, segmentHeight );
		// 	}
		// }
	};

	for (const match of matches) {
		if (match.token.length === 0) {
			continue;
		}

		let run: MatchRect | null = null;
		const flushRun = () => {
			if (run) {
				drawSegment(run);
				run = null;
			}
		};

		// this loop is so we can handle line wraps.
		for (let offset = 0; offset < match.token.length; offset++) {
			const position = match.from + offset;
			const character = match.token[offset];
			const rect =
				character === '\n' ? (eolRects.get(position) ?? null) : view.coordsForChar(position);

			if (!rect || rect.right <= editorRect.left || rect.left >= editorRect.right) {
				flushRun();
				continue;
			}

			const color = highlightColorAt(match, position);
			const start = position === match.from;
			const end = position + 1 === match.to;
			const sameRow = run !== null && Math.abs(run.top - rect.top) < 1;
			if (run && sameRow && run.color === color && Math.abs(run.right - rect.left) < 2) {
				run.right = rect.right;
				run.bottom = Math.max(run.bottom, rect.bottom);
				run.end = end;
			} else {
				flushRun();
				run = {
					left: rect.left,
					right: rect.right,
					top: rect.top,
					bottom: rect.bottom,
					color,
					start,
					end
				};
			}
		}
		flushRun();
	}
}

export function regexTokenHighlighter(regexInput: RegExp): Extension {
	return ViewPlugin.fromClass(
		class {
			decorations: DecorationSet;
			matches: RegexMatch[];
			hoveredMatch: MatchRange | null = null;
			canvas: HTMLCanvasElement;
			context: CanvasRenderingContext2D;
			resizeObserver: ResizeObserver;
			originalPosition: string;
			changedPosition: boolean;
			scrollDOM: HTMLElement;
			editorView: EditorView;
			scrollHandler: () => void;
			redrawFrame = 0;

			constructor(view: EditorView) {
				this.editorView = view;
				this.matches = findMatches(view.state.doc.toString(), regexInput);
<<<<<<< HEAD
				this.decorations = createMatchDecorations(this.matches);
=======
				this.decorations = createEmptyMatchDecorations(this.matches);
>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
				this.originalPosition = view.dom.style.position;
				this.changedPosition = getComputedStyle(view.dom).position === 'static';
				if (this.changedPosition) {
					view.dom.style.position = 'relative';
				}
				this.canvas = document.createElement('canvas');
				this.canvas.className = 'cm-regex-highlight-canvas';
				this.canvas.setAttribute('aria-hidden', 'true');
				this.canvas.style.position = 'absolute';
				this.canvas.style.inset = '0';
				this.canvas.style.pointerEvents = 'none';
				this.canvas.style.zIndex = '2';
				const context = this.canvas.getContext('2d');
				if (!context) {
					throw new Error('Unable to create the regex highlight canvas context.');
				}
				this.context = context;
				view.dom.append(this.canvas);
				this.scrollDOM = view.scrollDOM;
				this.scrollHandler = () => this.redraw(view);
				this.scrollDOM.addEventListener('scroll', this.scrollHandler, { passive: true });
				window.addEventListener('scroll', this.scrollHandler, true);
				this.resizeObserver = new ResizeObserver(this.scrollHandler);
				this.resizeObserver.observe(view.dom);
				this.redraw(view);
			}

			redraw(view: EditorView) {
				this.editorView = view;
				if (this.redrawFrame) {
					cancelAnimationFrame(this.redrawFrame);
				}
				this.redrawFrame = requestAnimationFrame(() => {
					this.redrawFrame = 0;
					drawHighlights(
						this.canvas,
						this.context,
						this.editorView,
						this.matches,
						this.hoveredMatch
					);
				});
			}

			update(update: ViewUpdate) {
				let hoverChanged = false;
				for (const transaction of update.transactions) {
					for (const effect of transaction.effects) {
						if (effect.is(setHoveredMatch)) {
							this.hoveredMatch = effect.value;
							hoverChanged = true;
						}
					}
				}

				if (update.docChanged) {
					this.matches = findMatches(update.view.state.doc.toString(), regexInput);
<<<<<<< HEAD
					this.decorations = createMatchDecorations(this.matches);
=======
					this.decorations = createEmptyMatchDecorations(this.matches);
>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
					// this.hoveredMatch = null;
				}
				if (update.docChanged || update.viewportChanged || hoverChanged) {
					this.redraw(update.view);
				}
			}

			destroy() {
				this.resizeObserver.disconnect();
				this.scrollDOM.removeEventListener('scroll', this.scrollHandler);
				window.removeEventListener('scroll', this.scrollHandler, true);
				if (this.redrawFrame) {
					cancelAnimationFrame(this.redrawFrame);
				}
				this.canvas.remove();
				// if ( this.changedPosition ) {
				// 	this.editorView.dom.style.position = this.originalPosition;
				// }
			}
		},
		{
			decorations: (plugin) => plugin.decorations,
			eventHandlers: {
				// pointermove ( event, view ) {
				// 	const match = findHoveredMatch(
				// 		view,
				// 		event.target,
				// 		event.clientX,
				// 		event.clientY,
				// 		this.matches
				// 	);
				// 	const hoveredMatch = match ? { from: match.from, to: match.to } : null;
				// 	if (
				// 		this.hoveredMatch?.from === hoveredMatch?.from &&
				// 		this.hoveredMatch?.to === hoveredMatch?.to
				// 	) {
				// 		return;
				// 	}
				// 	view.dispatch( { effects: setHoveredMatch.of( hoveredMatch ) } );
				// },
				// pointerleave ( _event, view ) {
				// 	if ( this.hoveredMatch ) {
				// 		view.dispatch( { effects: setHoveredMatch.of( null ) } );
				// 	}
				// },
				// pointerout ( event, view ) {
				// 	if ( event.relatedTarget instanceof Node && view.dom.contains( event.relatedTarget ) ) {
				// 		return;
				// 	}
				// 	if ( this.hoveredMatch ) {
				// 		view.dispatch( { effects: setHoveredMatch.of( null ) } );
				// 	}
				// }
			}
		}
	);
}
