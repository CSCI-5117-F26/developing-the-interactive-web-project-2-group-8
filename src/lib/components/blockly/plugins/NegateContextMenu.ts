import * as Blockly from "blockly"


export function registerNegateBlocks () {
  const negateItem: Blockly.ContextMenuRegistry.RegistryItem = {
    displayText: 'Negate',
    scopeType: Blockly.ContextMenuRegistry.ScopeType.BLOCK,
    preconditionFn: function ( scope: Blockly.ContextMenuRegistry.Scope ) {
      if ( scope.block && scope.block.getInput( 'negate' ) != null ) {
        return 'enabled';

      }
      else return 'hidden';
    },
    callback: function ( scope: Blockly.ContextMenuRegistry.Scope ) {
      if ( scope.block ) {
        scope.block.setFieldValue( ( scope.block.getFieldValue( 'negate' ) == "FALSE" ) ? "TRUE" : "FALSE", 'negate' );
        // scope.block.getField( 'negate' )!.getValidator()!( scope.block )
        scope.block.markDirty()
      }
    },
    id: 'negate',
    weight: 0,
  };
  Blockly.ContextMenuRegistry.registry.register( negateItem );
}