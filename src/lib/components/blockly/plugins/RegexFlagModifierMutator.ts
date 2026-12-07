import * as Blockly from 'blockly';

const MUTATOR = 'regex_flag_modifier_mutator';
const MUTATOR_ITEM_CHECK = 'REGEX_FLAG_MODIFIER_MUTATOR_ITEM';
const flagOptions: [ string, string ][] = [
  [ 'Case-Insensitive', 'i' ],
  [ 'Multiline', 'm' ],
  [ 'Wildcard All', 's' ],
];
const flagLabels: Record<RegexFlagModifierRow[ 'flag' ], string> = {
  i: 'Case-Insensitive',
  m: 'Multiline',
  s: 'Wildcard All',
};
const modeOptions: [ string, string ][] = [
  [ 'Enable', 'enable' ],
  [ 'Disable', 'disable' ],
];

export type RegexFlagModifierRow = {
  flag: 'i' | 'm' | 's';
  mode: 'enable' | 'disable';
};

type ModifierBlock = Blockly.Block & {
  flagModifierRows_?: RegexFlagModifierRow[];
  updateFlagModifierShape_?: ( rows: RegexFlagModifierRow[] ) => void;
};

type MutatorRowBlock = Blockly.Block;

function isModifierFlag ( value: unknown ): value is RegexFlagModifierRow[ 'flag' ] {
  return value === 'i' || value === 'm' || value === 's';
}

function isModifierMode ( value: unknown ): value is RegexFlagModifierRow[ 'mode' ] {
  return value === 'enable' || value === 'disable';
}

function parseRows ( rows: unknown ): RegexFlagModifierRow[] {
  if ( rows === undefined ) return [];
  if ( !Array.isArray( rows ) ) throw new Error( 'Invalid regex flag modifier state.' );

  return rows.map( ( row ) => {
    if (
      typeof row !== 'object' ||
      row === null ||
      !isModifierFlag( ( row as Record<string, unknown> ).flag ) ||
      !isModifierMode( ( row as Record<string, unknown> ).mode )
    ) {
      throw new Error( 'Invalid regex flag modifier row.' );
    }
    return {
      flag: ( row as RegexFlagModifierRow ).flag,
      mode: ( row as RegexFlagModifierRow ).mode,
    };
  } );
}

Blockly.Blocks[ 'regex_flag_modifier_mutator_container' ] = {
  init: function () {
    this.appendDummyInput().appendField( 'Modifier flags' );
    this.appendStatementInput( 'STACK' ).setCheck( MUTATOR_ITEM_CHECK );
    this.setColour( 225 );
    this.contextMenu = false;
    this.setStyle( 'regex_def' )
  },
};

Blockly.Blocks[ 'regex_flag_modifier_mutator_row' ] = {
  init: function () {
    this.appendDummyInput()
      .appendField( new Blockly.FieldDropdown( flagOptions ), 'FLAG' )
      .appendField( new Blockly.FieldDropdown( modeOptions ), 'MODE' );
    this.setPreviousStatement( true, MUTATOR_ITEM_CHECK );
    this.setNextStatement( true, MUTATOR_ITEM_CHECK );
    this.setColour( 225 );
    this.contextMenu = false;
    this.setStyle( 'regex_def' )
  },
};

const flagModifierMutatorMixin = {
  saveExtraState: function ( this: ModifierBlock ) {
    return { rows: getRegexFlagModifierRows( this ) };
  },

  loadExtraState: function ( this: ModifierBlock, state: { rows?: unknown } ) {
    const rows = parseRows( state?.rows );
    this.flagModifierRows_ = rows;
    this.updateFlagModifierShape_?.( rows );
  },

  decompose: function ( this: ModifierBlock, workspace: Blockly.Workspace ) {
    const container = workspace.newBlock( 'regex_flag_modifier_mutator_container' );
    if ( container instanceof Blockly.BlockSvg ) container.initSvg();
    let connection = container.getInput( 'STACK' )?.connection;

    for ( const row of getRegexFlagModifierRows( this ) ) {
      const mutatorRow = workspace.newBlock( 'regex_flag_modifier_mutator_row' ) as MutatorRowBlock;
      if ( mutatorRow instanceof Blockly.BlockSvg ) mutatorRow.initSvg();
      if ( !connection || !mutatorRow.previousConnection ) {
        throw new Error( 'Regex flag modifier row is missing a statement connection.' );
      }
      mutatorRow.setFieldValue( row.flag, 'FLAG' );
      mutatorRow.setFieldValue( row.mode, 'MODE' );
      connection.connect( mutatorRow.previousConnection );
      connection = mutatorRow.nextConnection;
    }

    return container;
  },

  compose: function ( this: ModifierBlock, container: Blockly.Block ) {
    const rows: RegexFlagModifierRow[] = [];
    let mutatorRow = container.getInputTargetBlock( 'STACK' );

    while ( mutatorRow ) {
      const flag = mutatorRow.getFieldValue( 'FLAG' );
      const mode = mutatorRow.getFieldValue( 'MODE' );
      if ( !isModifierFlag( flag ) || !isModifierMode( mode ) ) {
        throw new Error( 'Invalid regex flag modifier row.' );
      }
      rows.push( { flag, mode } );
      mutatorRow = mutatorRow.nextConnection?.targetBlock() ?? null;
    }

    this.flagModifierRows_ = rows;
    this.updateFlagModifierShape_?.( rows );
  },
};

if ( !Blockly.Extensions.isRegistered( MUTATOR ) ) {
  Blockly.Extensions.registerMutator(
    MUTATOR,
    flagModifierMutatorMixin,
    undefined,
    [ 'regex_flag_modifier_mutator_row' ],
  );
}

export function applyRegexFlagModifierMutator ( block: Blockly.Block ) {
  const modifierBlock = block as ModifierBlock;
  modifierBlock.flagModifierRows_ = [];
  modifierBlock.updateFlagModifierShape_ = ( rows ) => {
    for ( const input of [ ...modifierBlock.inputList ] ) {
      if ( input.name.startsWith( 'modifier_row_' ) ) {
        modifierBlock.removeInput( input.name, true );
      }
    }

    rows.forEach( ( row, index ) => {
      const inputName = `modifier_row_${ index }`;
      modifierBlock.appendDummyInput( inputName )
        .appendField( flagLabels[ row.flag ], `modifier_flag_${ index }` )
        .appendField( new Blockly.FieldDropdown( modeOptions ), `modifier_mode_${ index }` );
      modifierBlock.setFieldValue( row.mode, `modifier_mode_${ index }` );
      if ( modifierBlock.getInput( 'capture' ) ) {
        modifierBlock.moveInputBefore( inputName, 'capture' );
      }
    } );
  };
  Blockly.Extensions.apply( MUTATOR, block, true );
}

export function getRegexFlagModifierRows ( block: Blockly.Block ): RegexFlagModifierRow[] {
  const modifierBlock = block as ModifierBlock;
  return ( modifierBlock.flagModifierRows_ ?? [] ).map( ( row, index ) => {
    const mode = block.getFieldValue( `modifier_mode_${ index }` );
    return {
      flag: row.flag,
      mode: isModifierMode( mode ) ? mode : row.mode,
    };
  } );
}
