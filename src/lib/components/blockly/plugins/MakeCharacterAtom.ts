import * as Blockly from "blockly"

export function registerMakeCharacterAtom () {
  const makeCharacterAtomItem: Blockly.ContextMenuRegistry.RegistryItem = {
    displayText: 'Make Atom',
    scopeType: Blockly.ContextMenuRegistry.ScopeType.BLOCK,
    preconditionFn: function ( scope: Blockly.ContextMenuRegistry.Scope ) {
      if (
        scope.block &&
        ![ "regex_def", "flag" ].includes( scope.block.getStyleName() ) &&
        scope.block.outputConnection != null &&
        !scope.block.outputConnection.isConnected()
      ) {
        return 'enabled';
      }
      else return 'hidden';
    },
    callback: function ( scope: Blockly.ContextMenuRegistry.Scope ) {
      if ( scope.block ) {
        const atomCharacter = scope.block.workspace.newBlock( 'atom_character' );
        const position = scope.block.getRelativeToSurfaceXY();
        const blockConnection = scope.block.outputConnection;
        const atomCharacterConnection = atomCharacter.getInput( 'c0' )?.connection;

        if ( atomCharacterConnection && blockConnection ) {
          atomCharacterConnection.connect( blockConnection );
        }

        atomCharacter.initSvg();
        atomCharacter.render();
        if ( atomCharacter instanceof Blockly.BlockSvg ) {
          atomCharacter.moveTo( position );
        }
      }
    },
    id: 'makeAtom',
    weight: 0,
  };
  Blockly.ContextMenuRegistry.registry.register( makeCharacterAtomItem );
}