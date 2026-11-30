import * as Blockly from "blockly/core"


import BlocklyEditor from './BlocklyEditor.svelte';
// import "./Blocks";
// import "./BlockGenerator";
import { TokyoNightTheme } from './plugins/Theme';

import Toolbox from './Toolbox.xml?raw';
import { pluginInfo as FlagConnectionChecker } from './plugins/FlagConnectionChecker';
import { registerNegateBlocks as registerNegateBlocks } from "./plugins/NegateContextMenu";
import { registerWrapBlock } from "./plugins/WrapBlockContextMenu";


// import '@blockly/continuous-toolbox';
// import { ContinuousFlyout, ContinuousMetrics, ContinuousToolbox, registerContinuousToolbox } from '@blockly/continuous-toolbox';
// console.log( ContinuousMetrics )



// registerContinuousToolbox();

if ( Blockly.ContextMenuRegistry ) {
  if ( !( Blockly.ContextMenuRegistry.registry.getItem( "negate" ) ) ) registerNegateBlocks();
  if ( !( Blockly.ContextMenuRegistry.registry.getItem( "wrap" ) ) ) registerWrapBlock();

  Blockly.ContextMenuItems.registerCommentOptions();
}

const Plugins = {
  // ...FlagConnectionChecker,
  // flyoutsVerticalToolbox: 'ContinuousFlyout',
  // metricsManager: 'ContinuousMetrics',
  // toolbox: 'ContinuousToolbox'
}

export { TokyoNightTheme, BlocklyEditor, Toolbox, Plugins };
