import * as Blockly from "blockly/core"


export const proceduresFlyoutCallback = function ( workspace: Blockly.Workspace ) {
  const blockList = [];
  blockList.push( {
    kind: 'block',
    type: 'regex_stub_def',
  } );
  for ( const model of workspace.getProcedureMap().getProcedures() ) {
    blockList.push( {
      kind: 'block',
      type: 'regex_stub_call',
      fields: {
        NAME: model.getName(),
      },
      extraState: {
        procedureId: model.getId(),
      },
    } );
  }
  return blockList;
};

