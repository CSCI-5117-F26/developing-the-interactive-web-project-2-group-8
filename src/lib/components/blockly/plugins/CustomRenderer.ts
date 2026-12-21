
import * as Blockly from "blockly";


const svgPaths = Blockly.utils.svgPaths;

class BlocklyRegexConstants extends Blockly.blockRendering.ConstantProvider {

  // override TAB_HEIGHT = 20;
  override NOTCH_WIDTH = 12;
  override NOTCH_HEIGHT = 4;
  override INSERTION_MARKER_COLOUR = "#545c7e";
  HIGHLIGHT_COLOR = "#97feaf";


  // override CURSOR_COLOUR = "#ff0000"
  // override MARKER_COLOUR = "#ff0000"
  override CORNER_RADIUS = 6;
  override STATEMENT_BOTTOM_SPACER = -4;
  // override BOTTOM_ROW_AFTER_STATEMENT_MIN_HEIGHT = 0;
  override EMPTY_STATEMENT_INPUT_HEIGHT = 12;


  constructor () {
    super();
  }



  protected getCSS_ ( selector: string ): string[] {
    // prettier-ignore
    return [
      `${ selector }.injectionDiv {`,
      `--blockly-active-node-color: #fc3;`,
      `}`,
      // Text.
      `${ selector } .blocklyText, `,
      `${ selector } .blocklyFlyoutLabelText {`,
      `font: ${ this.FIELD_TEXT_FONTWEIGHT } ` +
      `${ this.FIELD_TEXT_FONTSIZE }pt ${ this.FIELD_TEXT_FONTFAMILY };`,
      `}`,

      // Fields.
      `${ selector } .blocklyText {`,
      `fill: #fff;`,
      `}`,
      `${ selector } .blocklyNonEditableField>rect,`,
      `${ selector } .blocklyEditableField>rect {`,
      `fill: ${ this.FIELD_BORDER_RECT_COLOUR };`,
      `fill-opacity: .6;`,
      `stroke: none;`,
      `}`,
      `${ selector } .blocklyNonEditableField>text,`,
      `${ selector } .blocklyEditableField>text {`,
      `fill: #000;`,
      `}`,

      // Flyout labels.
      `${ selector } .blocklyFlyoutLabelText {`,
      `fill: #000;`,
      `}`,

      // Bubbles.
      `${ selector } .blocklyText.blocklyBubbleText {`,
      `fill: #000;`,
      `}`,

      // Editable field hover.
      `${ selector } .blocklyEditableField:not(.blocklyEditing):hover>rect {`,
      `stroke: #fff;`,
      `stroke-width: 2;`,
      `}`,

      // Text field input.
      `${ selector } .blocklyHtmlInput {`,
      `font-family: ${ this.FIELD_TEXT_FONTFAMILY };`,
      `font-weight: ${ this.FIELD_TEXT_FONTWEIGHT };`,
      `}`,

      // Selection highlight.
      `${ selector } .blocklySelected>.blocklyPath {`,
      `stroke: ${ this.HIGHLIGHT_COLOR };`,
      `stroke-width: 2px;`,
      `}`,

      // Connection highlight.
      `${ selector } .blocklyHighlightedConnectionPathVisible {`,
      `stroke: ${ this.HIGHLIGHT_COLOR };`,
      `}`,

      // Replaceable highlight.
      `${ selector } .blocklyReplaceable .blocklyPath {`,
      `fill-opacity: .5;`,
      `}`,
      `${ selector } .blocklyReplaceable .blocklyPathLight,`,
      `${ selector } .blocklyReplaceable .blocklyPathDark {`,
      `display: none;`,
      `}`,

      // Insertion marker.
      `${ selector } .blocklyInsertionMarker>.blocklyPath {`,
      `fill-opacity: ${ this.INSERTION_MARKER_OPACITY };`,
      `stroke: none;`,
      `}`,
    ];
  }


  /**
   * @returns An object containing sizing and path information about outside
   *     corners.
   */
  protected makeOutsideCorners (): Blockly.blockRendering.OutsideCorners {
    const radius = this.CORNER_RADIUS;
    /** SVG path for drawing the rounded top-left corner. */
    const topLeft =
      svgPaths.moveBy( 0, radius ) +
      svgPaths.arc( 'a', '0 0,1', radius, svgPaths.point( radius, -radius ) );

    /** SVG path for drawing the rounded top-right corner. */
    const topRight = svgPaths.arc(
      'a',
      '0 0,1',
      radius,
      svgPaths.point( radius, radius ),
    );

    /** SVG path for drawing the rounded bottom-left corner. */
    const bottomLeft = svgPaths.arc(
      'a',
      '0 0,1',
      radius,
      svgPaths.point( -radius, -radius ),
    );

    /** SVG path for drawing the rounded bottom-right corner. */
    const bottomRight = svgPaths.arc(
      'a',
      '0 0,1',
      radius,
      svgPaths.point( -radius, radius ),
    );

    return {
      topLeft,
      topRight,
      bottomRight,
      bottomLeft,
      rightHeight: radius,
    };
  }
}


class BlocklyRegexDrawer extends Blockly.blockRendering.Drawer {
  constructor ( block: Blockly.BlockSvg, info: Blockly.blockRendering.RenderInfo ) {
    super( block, info )
  }

  protected drawStatementInput_ ( row: Blockly.blockRendering.Row ) {
    const input = row.getLastInput();
    if ( !input ) return;
    // Where to start drawing the notch, which is on the right side in LTR.
    const x = input.xPos + input.notchOffset + ( input.shape as Blockly.blockRendering.Notch ).width;

    const innerTopLeftCorner =
      ( input.shape as Blockly.blockRendering.Notch ).pathRight +
      svgPaths.lineOnAxis(
        'h',
        -( input.notchOffset - this.constants_.INSIDE_CORNERS.width ),
      ) +
      this.constants_.INSIDE_CORNERS.pathTop;

    const innerHeight = row.height - 2 * this.constants_.INSIDE_CORNERS.height;

    this.outlinePath_ +=
      svgPaths.lineOnAxis( 'H', x ) +
      innerTopLeftCorner +
      svgPaths.lineOnAxis( 'v', innerHeight ) +
      this.constants_.INSIDE_CORNERS.pathBottom +
      svgPaths.lineOnAxis(
        'h',
        input.notchOffset - this.constants_.INSIDE_CORNERS.width,
      ) +
      ( input.shape as Blockly.blockRendering.Notch ).pathLeft +
      svgPaths.lineOnAxis( 'H', row.xPos + row.width );

    this.positionStatementInputConnection_( row );
  }

}

class BlocklyRegexInfo extends Blockly.thrasos.RenderInfo {

  constructor ( renderer: Blockly.thrasos.Renderer, block: Blockly.BlockSvg ) {
    super( renderer, block )
  }


  override getSpacerRowHeight_ ( prev: Blockly.blockRendering.Row, next: Blockly.blockRendering.Row ) {
    // If we have an empty block add a spacer to increase the height.
    if ( Blockly.blockRendering.Types.isTopRow( prev ) && Blockly.blockRendering.Types.isBottomRow( next ) ) {
      return this.constants_.EMPTY_BLOCK_SPACER_HEIGHT;
    }
    // Top and bottom rows act as a spacer so we don't need any extra padding.
    if ( Blockly.blockRendering.Types.isTopRow( prev ) || Blockly.blockRendering.Types.isBottomRow( next ) ) {
      return this.constants_.NO_PADDING;
    }
    if ( prev.hasExternalInput && next.hasExternalInput ) {
      return this.constants_.LARGE_PADDING;
    }
    if ( !prev.hasStatement && next.hasStatement ) {
      return this.constants_.BETWEEN_STATEMENT_PADDING_Y;
    }
    if ( prev.hasStatement && next.hasStatement ) {
      return this.constants_.LARGE_PADDING;
    }
    if ( prev.hasDummyInput || next.hasDummyInput ) {
      return this.constants_.MEDIUM_PADDING;
    }
    return this.constants_.LARGE_PADDING;
  }

}


export class BlocklyRegexRenderer extends Blockly.thrasos.Renderer {
  constructor () {
    super( "regex_renderer" );
  }

  protected makeConstants_ (): Blockly.blockRendering.ConstantProvider {
    return new BlocklyRegexConstants();
  }

  protected makeDrawer_ ( block: Blockly.BlockSvg, info: Blockly.blockRendering.RenderInfo ): Blockly.blockRendering.Drawer {

    return new BlocklyRegexDrawer( block, info );
  }

  makePathObject ( root: SVGElement, style: Blockly.Theme.BlockStyle ): Blockly.blockRendering.IPathObject {

    return super.makePathObject( root, style )
  }

  protected makeRenderInfo_ ( block: Blockly.BlockSvg ): Blockly.thrasos.RenderInfo {

    return new BlocklyRegexInfo( this, block );
  }
}


export const registrationType = Blockly.registry.Type.RENDERER;
export const registrationName = 'regex_renderer';

// if ( !Blockly.registry.hasItem( registrationType, registrationName ) ) {

//   Blockly.blockRendering.register( 'regex_renderer', BlocklyRegexRenderer );
// }