import * as Blockly from "blockly"


export function registerWrapBlock () {
  const wrapItem: Blockly.ContextMenuRegistry.RegistryItem = {
    displayText: 'Wrap in Capture',
    scopeType: Blockly.ContextMenuRegistry.ScopeType.BLOCK,
    preconditionFn: function ( scope: Blockly.ContextMenuRegistry.Scope ) {
      if ( scope.block && ![ "regex_def", "flag" ].includes( scope.block.getStyleName() ) && scope.block.outputConnection == null ) {
        return 'enabled';
      }
      else return 'hidden';
    },
    callback: function ( scope: Blockly.ContextMenuRegistry.Scope ) {
      if ( scope.block ) {
        const workspace = scope.block.workspace;
        const capturingGroup = workspace.newBlock( 'atom_capturing_group' );
        const position = scope.block.getRelativeToSurfaceXY();
        const blockConnection = scope.block.outputConnection || scope.block.previousConnection;
        const parentConnection = blockConnection?.targetConnection;


        const captureConnection = capturingGroup.getInput( 'capture' )?.connection;
        const topConnection = capturingGroup.outputConnection || capturingGroup.previousConnection;
        if ( parentConnection && blockConnection?.isConnected() ) {
          blockConnection.disconnect();
        }
        if ( topConnection && parentConnection ) {
          topConnection.connect( parentConnection );
        }
        if ( captureConnection && blockConnection ) {
          captureConnection.connect( blockConnection );
        }

        capturingGroup.initSvg();
        capturingGroup.render();
      }
    },
    id: 'wrap',
    weight: 0,
  };
  Blockly.ContextMenuRegistry.registry.register( wrapItem );
}