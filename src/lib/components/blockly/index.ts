import * as Blockly from 'blockly/core';
import { browser } from '$app/env';

import BlocklyEditor from './BlocklyEditor.svelte';
// import "./Blocks";
// import "./BlockGenerator";
import { TokyoNightTheme } from './plugins/Theme';

import Toolbox from './Toolbox.xml?raw';
import { pluginInfo as FlagConnectionChecker } from './plugins/FlagConnectionChecker';
import { registerNegateBlocks as registerNegateBlocks } from './plugins/NegateContextMenu';
import { registerWrapBlock } from './plugins/WrapBlockContextMenu';
import * as BlockDynamicConnection from '@blockly/block-dynamic-connection';
import { registerMakeCharacterAtom } from "./plugins/MakeCharacterAtom";
import * as BlocklySharedProcedures from '@blockly/block-shareable-procedures';
import { BlocklyRegexRenderer } from "./plugins/CustomRenderer";

// import '@blockly/continuous-toolbox';
// import { ContinuousFlyout, ContinuousMetrics, ContinuousToolbox, registerContinuousToolbox } from '@blockly/continuous-toolbox';
// console.log( ContinuousMetrics )

// registerContinuousToolbox();

if (Blockly.ContextMenuRegistry) {
	if (!Blockly.ContextMenuRegistry.registry.getItem('negate')) registerNegateBlocks();
	if (!Blockly.ContextMenuRegistry.registry.getItem('wrap')) registerWrapBlock();
	if (!Blockly.ContextMenuRegistry.registry.getItem('makeAtom')) registerMakeCharacterAtom();

	// unregisterProcedureBlocks();
	// Blockly.common.defineBlocks( blocks );

  console.log( BlocklySharedProcedures )

  Blockly.ContextMenuItems.registerCommentOptions();

  if ( !Blockly.registry.hasItem( Blockly.registry.Type.RENDERER, 'regex_renderer' ) ) {
    Blockly.blockRendering.register( 'regex_renderer', BlocklyRegexRenderer );
  }
}

export function GetPlugins () {



  return {
    plugins: {
      connectionPreviewer:
        BlockDynamicConnection.decoratePreviewer(
          // Replace with a custom connection previewer, or remove to decorate
          // the default one.
          Blockly.InsertionMarkerPreviewer,
        )
    },
    renderer: "regex_renderer",
    // ...FlagConnectionChecker,
    // flyoutsVerticalToolbox: 'ContinuousFlyout',
    // metricsManager: 'ContinuousMetrics',
    // toolbox: 'ContinuousToolbox'
  }

}

export { BlockDynamicConnection, TokyoNightTheme, BlocklyEditor, Toolbox };
