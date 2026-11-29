import { StateEffect, type Extension } from '@codemirror/state';
import {
	Decoration,
	ViewPlugin,
	WidgetType,
	type DecorationSet,
	type EditorView,
	type ViewUpdate
} from '@codemirror/view';
import { showWhitespace } from './WhitespaceWidget';
type RegexTokenColor = "light" | "dark"


type RegexMatch = {
	from: number;
	to: number;
	token: string;
	color: RegexTokenColor;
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
}

const setHoveredMatch = StateEffect.define<MatchRange | null>();
const captureGroupColors = [
	'rgba(122, 162, 247, 0.3)',
	'rgba(187, 154, 247, 0.3)',
	'rgba(125, 207, 255, 0.3)',
	'rgba(158, 206, 106, 0.3)',
	'rgba(255, 158, 100, 0.3)',
	'rgba(247, 118, 142, 0.3)'
];
const matchColors: Record<RegexTokenColor, string> = {
	light: 'rgba(122, 162, 247, 0.28)',
	dark: 'rgba(61, 89, 161, 0.42)'
};
const hoverBorderColor = '#f7768e';

class EmptyMatchWidget extends WidgetType {
	toDOM (): HTMLElement {
		const marker = document.createElement( 'span' );
		marker.className = 'cm-regex-empty-match';
		marker.setAttribute( 'aria-hidden', 'true' );
		return marker;
	}

	ignoreEvent (): boolean {
		return true;
	}
}

const emptyMatchWidget = new EmptyMatchWidget();

function findMatches ( text: string, pattern: RegExp | null ): RegexMatch[] {
	if ( !pattern ) {
		return [];
	}

	console.log( pattern )

	const matches = pattern
		? pattern.global
			? text.matchAll( pattern )
			: [ pattern.exec( text ) ].filter( ( match ) => match !== null )
		: [];
	const results: RegexMatch[] = [];

	for ( const match of matches ) {
		if ( match.index === undefined ) {
			continue;
		}

		const color: RegexTokenColor = results.length % 2 === 0 ? 'light' : 'dark';
		results.push( {
			from: match.index,
			to: match.index + match[ 0 ].length,
			token: match[ 0 ],
			color,
			groups: ( match.indices?.slice( 1 ) ?? [] ).flatMap( ( range, index ) =>
				range ? [ { number: index + 1, from: range[ 0 ], to: range[ 1 ] } ] : []
			)
		} );
	}

	return results;
}

function highlightColorAt ( match: RegexMatch, position: number ): string {
	const group = match.groups
		.filter( ( candidate ) => position >= candidate.from && position < candidate.to )
		.sort(
			( a, b ) => a.to - a.from - ( b.to - b.from ) || a.number - b.number
		)[ 0 ];
	return group
		? captureGroupColors[ ( group.number - 1 ) % captureGroupColors.length ]
		: matchColors[ match.color ];
}

function isWithinRect (
	rect: { left: number; right: number; top: number; bottom: number } | null,
	x: number,
	y: number
): boolean {
	return rect !== null && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

function findMatchAtPosition (
	position: number,
	matches: RegexMatch[],
	character?: string
): RegexMatch | null {
	return (
		matches.find(
			( match ) =>
				position >= match.from &&
				position < match.to &&
				( character === undefined || match.token[ position - match.from ] === character )
		) ?? null
	);
}

function findHoveredMatch (
	view: EditorView,
	target: EventTarget | null,
	x: number,
	y: number,
	matches: RegexMatch[]
): RegexMatch | null {
	const position = view.posAtCoords( { x, y } );
	if ( position !== null ) {
		for ( const charPosition of [ position, position - 1 ] ) {
			const match = findMatchAtPosition( charPosition, matches );
			if ( match && isWithinRect( view.coordsForChar( charPosition ), x, y ) ) {
				return match;
			}
		}
	}

	const targetElement =
		target instanceof Element
			? target
			: target instanceof Node
				? target.parentElement
				: null;
	const lineElement = targetElement?.closest( '.cm-line' );
	if ( !lineElement || !view.contentDOM.contains( lineElement ) ) {
		return null;
	}

	const eolMarker = lineElement.querySelector<HTMLElement>( '.cm-eol-marker' );
	if ( eolMarker && isWithinRect( eolMarker.getBoundingClientRect(), x, y ) ) {
		const markerPosition = view.posAtDOM( eolMarker );
		for ( const charPosition of [ markerPosition, markerPosition - 1 ] ) {
			const match = findMatchAtPosition( charPosition, matches, '\n' );
			if ( match ) {
				return match;
			}
		}
	}

	return null;
}

function drawHighlights (
	canvas: HTMLCanvasElement,
	context: CanvasRenderingContext2D,
	view: EditorView,
	matches: RegexMatch[],
	hoveredMatch: MatchRange | null
): void {
	const pixelRatio = window.devicePixelRatio || 1;
	const width = view.dom.clientWidth;
	const height = view.dom.clientHeight;
	canvas.width = Math.round( width * pixelRatio );
	canvas.height = Math.round( height * pixelRatio );
	canvas.style.width = `${ width }px`;
	canvas.style.height = `${ height }px`;
	context.setTransform( pixelRatio, 0, 0, pixelRatio, 0, 0 );
	context.clearRect( 0, 0, width, height );

	const editorRect = view.dom.getBoundingClientRect();

	const eolRects = new Map<number, DOMRect>();
	for ( const marker of view.dom.querySelectorAll<HTMLElement>( '.cm-eol-marker' ) ) {
		eolRects.set( view.posAtDOM( marker ), marker.getBoundingClientRect() );
	}
	const whitespaceRects = new Map<number, DOMRect>();
	for ( const marker of view.dom.querySelectorAll<HTMLElement>( '.cm-eol-marker' ) ) {
		whitespaceRects.set( view.posAtDOM( marker ), marker.getBoundingClientRect() );
	}


	const drawSegment = (
		run: MatchRect
	) => {
		const x = run.left - editorRect.left;
		const y = run.top - editorRect.top;
		const segmentWidth = Math.max( run.right - run.left, 1 );
		const segmentHeight = Math.max( run.bottom - run.top, 1 );
		context.fillStyle = run.color;
		context.fillRect( x, y, segmentWidth, segmentHeight );
		context.fillStyle = run.color;
		context.fillRect( x, y + segmentHeight - 1, segmentWidth, 1 );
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

	for ( const match of matches ) {
		if ( match.token.length === 0 ) {
			continue;
		}

		let run: MatchRect | null = null;
		const flushRun = () => {
			if ( run ) {
				drawSegment( run );
				run = null;
			}
		};

		// this loop is so we can handle line wraps.
		for ( let offset = 0; offset < match.token.length; offset++ ) {
			const position = match.from + offset;
			const character = match.token[ offset ];
			const rect = character === '\n' ? eolRects.get( position ) ?? null : view.coordsForChar( position );

			console.log( view.domAtPos( position ) )
			if ( !rect || rect.right <= editorRect.left || rect.left >= editorRect.right ) {
				flushRun();
				continue;
			}

			const color = highlightColorAt( match, position );
			const start = position === match.from;
			const end = position + 1 === match.to;
			const sameRow = run !== null && Math.abs( run.top - rect.top ) < 1;
			if (
				run &&
				sameRow &&
				run.color === color &&
				Math.abs( run.right - rect.left ) < 2
			) {
				run.right = rect.right;
				run.bottom = Math.max( run.bottom, rect.bottom );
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

export function regexTokenHighlighter ( regexInput: RegExp ): Extension {
	return ViewPlugin.fromClass(
		class {
			// decorations: DecorationSet;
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

			constructor ( view: EditorView ) {
				this.editorView = view;
				this.matches = findMatches( view.state.doc.toString(), regexInput );
				// this.decorations = createTokenDecorations( view, this.matches );
				this.originalPosition = view.dom.style.position;
				this.changedPosition = getComputedStyle( view.dom ).position === 'static';
				if ( this.changedPosition ) {
					view.dom.style.position = 'relative';
				}
				this.canvas = document.createElement( 'canvas' );
				this.canvas.setAttribute( 'aria-hidden', 'true' );
				this.canvas.style.position = 'absolute';
				this.canvas.style.inset = '0';
				this.canvas.style.pointerEvents = 'none';
				this.canvas.style.zIndex = '2';
				const context = this.canvas.getContext( '2d' );
				if ( !context ) {
					throw new Error( 'Unable to create the regex highlight canvas context.' );
				}
				this.context = context;
				view.dom.append( this.canvas );
				this.scrollDOM = view.scrollDOM;
				this.scrollHandler = () => this.redraw( view );
				this.scrollDOM.addEventListener( 'scroll', this.scrollHandler, { passive: true } );
				window.addEventListener( 'scroll', this.scrollHandler, true );
				this.resizeObserver = new ResizeObserver( this.scrollHandler );
				this.resizeObserver.observe( view.dom );
				this.redraw( view );
			}

			redraw ( view: EditorView ) {
				this.editorView = view;
				if ( this.redrawFrame ) {
					cancelAnimationFrame( this.redrawFrame );
				}
				this.redrawFrame = requestAnimationFrame( () => {
					this.redrawFrame = 0;
					drawHighlights( this.canvas, this.context, this.editorView, this.matches, this.hoveredMatch );
				} );
			}

			update ( update: ViewUpdate ) {
				let hoverChanged = false;
				for ( const transaction of update.transactions ) {
					for ( const effect of transaction.effects ) {
						if ( effect.is( setHoveredMatch ) ) {
							this.hoveredMatch = effect.value;
							hoverChanged = true;
						}
					}
				}

				if ( update.docChanged ) {
					this.matches = findMatches( update.view.state.doc.toString(), regexInput );
					// this.hoveredMatch = null;
				}
				if ( update.docChanged || update.viewportChanged || hoverChanged ) {
					// this.decorations = createTokenDecorations( update.view, this.matches );
					this.redraw( update.view );
				}
			}

			destroy () {
				this.resizeObserver.disconnect();
				this.scrollDOM.removeEventListener( 'scroll', this.scrollHandler );
				window.removeEventListener( 'scroll', this.scrollHandler, true );
				if ( this.redrawFrame ) {
					cancelAnimationFrame( this.redrawFrame );
				}
				this.canvas.remove();
				// if ( this.changedPosition ) {
				// 	this.editorView.dom.style.position = this.originalPosition;
				// }
			}
		},
		{
			// decorations: ( plugin ) => plugin.decorations,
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
