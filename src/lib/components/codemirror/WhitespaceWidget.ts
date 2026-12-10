
import { type Extension } from "@codemirror/state";
import {
	Decoration,
	type DecorationSet,
	WidgetType,
	ViewPlugin,
	ViewUpdate,
	EditorView,
} from "@codemirror/view";

class WhitespaceWidget extends WidgetType {
	toDOM () {
		const span = document.createElement( "span" );
		span.textContent = "\u2022";
		span.style.opacity = "0.5"
		return span;
	}

	eq ( other: WhitespaceWidget ) {
		return true;
	}
}

const whitespaceDecoration = Decoration.mark( {
	class: "cm-space"
} );

export const showWhitespace = ViewPlugin.fromClass(
	class {
		decorations: DecorationSet;

		constructor ( view: EditorView ) {
			this.decorations = this.buildDecorations( view );
		}

		update ( update: ViewUpdate ) {
			if ( update.docChanged || update.viewportChanged ) {
				this.decorations = this.buildDecorations( update.view );
			}
		}

		buildDecorations ( view: EditorView ): DecorationSet {
			const decorations = [];

			for ( const { from, to } of view.visibleRanges ) {
				for ( let pos = from; pos < to; pos++ ) {
					if ( view.state.doc.sliceString( pos, pos + 1 ) === " " ) {
						decorations.push( whitespaceDecoration.range( pos, pos + 1 ) );
					}
				}
			}

			return Decoration.set( decorations, true );
		}
	},
	{
		decorations: ( v ) => v.decorations,
	}
);