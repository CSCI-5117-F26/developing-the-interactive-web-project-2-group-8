import * as Blockly from 'blockly';
import { SingleAlphaFieldInput } from './plugins/SingleAlphaFieldInput';
import { HexFieldInput } from './plugins/HexFieldInput';
import {
  isValidUnicodePropertyValue,
  syncUnicodePropertyValueInput,
  UnicodePropertyFieldInput,
  UnicodePropertyValueFieldInput
} from './plugins/UnicodeProperties';
import {
  applyRegexFlagModifierMutator,
  getRegexFlagModifierRows
} from './plugins/RegexFlagModifierMutator';
import * as BlocklySharedProcedures from '@blockly/block-shareable-procedures';

/* TODO
  - character class.
  - disjunction |
  - inline modiifer
  - whatever the unicode class thing is??
  - auto capture group
  - properly literal things
  - unicode aware mode :(
*/


// this is the top-level block that defines the regex
Blockly.Blocks[ "regex_definition" ] = {
  init: function ( this: Blockly.Block ) {
    this.appendDummyInput( 'regex_label' )
      .setAlign( Blockly.inputs.Align.RIGHT )
      .appendField( 'Regular Expression' );
    this.appendStatementInput( 'regex' )
      .setCheck( 'Atom' );
    this.appendDummyInput( 'flag_label' )
      .setAlign( Blockly.inputs.Align.RIGHT )
      .appendField( 'Flags' );
    this.appendStatementInput( 'flags' )
      .setCheck( 'Flag' );
    this.setInputsInline( true )
    this.setTooltip( 'Connect blocks to this to define your Regular Expression' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setDeletable( false );
    this.setMovable( false );
    this.setStyle( "regex_def" )
  }
};


type RegexProcedureBlock = Blockly.Block & {
  model?: BlocklySharedProcedures.ObservableProcedureModel;
  pendingProcedureId?: string;
  doProcedureUpdate (): void;
};

Blockly.Blocks[ 'regex_stub_def' ] = {
  init: function ( this: RegexProcedureBlock ) {
    const name = Blockly.Procedures.findLegalName( 'stub', this );
    this.model = new BlocklySharedProcedures.ObservableProcedureModel( this.workspace, name );
    Blockly.Events.disable();
    this.workspace.getProcedureMap().add( this.model );
    Blockly.Events.enable();
    this.appendDummyInput( 'label' )
      .appendField( 'Stub', 'label' )
      .appendField( new Blockly.FieldTextInput( name, function ( this: Blockly.FieldTextInput, newName: string ) {
        const block = this.getSourceBlock() as RegexProcedureBlock | null;
        if ( !block?.model ) return newName;
        const legalName = Blockly.Procedures.findLegalName( newName.trim() || 'stub', block );
        block.model.setName( legalName );
        return legalName;
      } ), 'NAME' )
    this.appendStatementInput( 'capture' )
      .setCheck( 'Atom' );
    this.setStyle( "stub" )

  },


  destroy: function ( this: RegexProcedureBlock ) {
    if ( this.isInsertionMarker() ) return;
    if ( this.model ) {
      this.workspace.getProcedureMap().delete( this.model.getId() );
    }
  },

  doProcedureUpdate ( this: RegexProcedureBlock ) {
    if ( this.model ) this.setFieldValue( this.model.getName(), 'NAME' );
  },
  getProcedureModel ( this: RegexProcedureBlock ) {
    return this.model;
  },

  isProcedureDef () {
    return true;
  },

  getVarModels () {
    // If your procedure references variables
    // then you should return those models here.
    return [];
  },


  // When doFullSerialization is true, we should serialize the full state of
  // the model.
  saveExtraState ( this: RegexProcedureBlock, doFullSerialization: boolean ) {
    const state = Object.create( null );
    state[ 'procedureId' ] = this.model?.getId() ?? "";

    if ( doFullSerialization ) {
      state[ 'name' ] = this.model?.getName() ?? this.getFieldValue( 'NAME' );
      state[ 'createNewModel' ] = true;
    }

    return state;
  },

  loadExtraState ( this: RegexProcedureBlock, state: { procedureId?: string; name?: string; createNewModel?: boolean } ) {
    const id = state[ 'procedureId' ]
    const map = this.workspace.getProcedureMap();

    if ( id && map.has( id ) && !state[ 'createNewModel' ] ) {
      if ( this.model ) map.delete( this.model.getId() );
      this.model = map.get( id ) as BlocklySharedProcedures.ObservableProcedureModel;
      this.doProcedureUpdate();
      return;
    }

    if ( this.model && state[ 'name' ] ) {
      this.model.setName( Blockly.Procedures.findLegalName( state[ 'name' ], this ) );
    }
    this.doProcedureUpdate();
  },
}

Blockly.Blocks[ 'regex_stub_call' ] = {
  init: function ( this: RegexProcedureBlock ) {
    this.appendDummyInput( 'label' )
      .appendField( 'Stub', 'label' )
      .appendField( new Blockly.FieldTextInput( 'stub' ), 'NAME' )

    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
    this.setStyle( "stub" )

  },
  getProcedureModel ( this: RegexProcedureBlock ) {
    return this.model;
  },

  doProcedureUpdate ( this: RegexProcedureBlock ) {
    if ( this.model ) this.setFieldValue( this.model.getName(), 'NAME' );
  },

  isProcedureDef () {
    return false;
  },

  getVarModels () {
    // If your procedure references variables
    // then you should return those models here.
    return [];
  },


  saveExtraState ( this: RegexProcedureBlock ) {
    return {
      'procedureId': this.model?.getId() ?? this.pendingProcedureId ?? "",
    };
  },

  loadExtraState ( this: RegexProcedureBlock, state: { procedureId?: string } ) {
    this.pendingProcedureId = state[ 'procedureId' ] ?? "";
    this.model = this.workspace.getProcedureMap()
      .get( this.pendingProcedureId ) as BlocklySharedProcedures.ObservableProcedureModel | undefined;
    this.doProcedureUpdate();
  },

  onchange ( this: RegexProcedureBlock, event: Blockly.Events.Abstract ) {
    const procedureId = this.model?.getId() ?? this.pendingProcedureId;
    if ( procedureId && this.workspace.getProcedureMap().has( procedureId ) ) {
      this.model = this.workspace.getProcedureMap().get( procedureId ) as BlocklySharedProcedures.ObservableProcedureModel;
      this.doProcedureUpdate();
      return;
    }
    if ( procedureId && event.type === Blockly.Events.BLOCK_DELETE ) {
      const deleteEvent = event as Blockly.Events.BlockDelete;
      const deletedJson = deleteEvent.oldJson as
        | { type?: string; extraState?: { procedureId?: string } }
        | undefined;
      if ( deletedJson?.type === 'regex_stub_def' &&
        deletedJson.extraState?.procedureId === procedureId ) {
        this.dispose();
      }
    }
  }
};

/* ----- Atoms ----- */
// Atoms are the most basic units of a regular expression. Each atom consumes zero 
// or more characters in the string, and either fails the match or allows the pattern 
// to continue matching with the next atom.
type AtomCharacterBlock = Blockly.Block & AtomCharacterMixin;
interface AtomCharacterMixin extends AtomCharacterMixinType { }
type AtomCharacterMixinType = typeof ATOM_CHARACTER;

const ATOM_CHARACTER = {
  /** Minimum number of inputs for this block. */
  minInputs: 1,

  /** Count of item inputs. */
  itemCount: 0,
  init: function ( this: AtomCharacterBlock ) {
    this.itemCount = this.minInputs;
    this.addFirstInput();
    for ( let i = 1; i < this.minInputs; i++ ) {
      const input = this.appendValueInput( `C${ i }` );
      input.setAlign( Blockly.inputs.Align.RIGHT );
    }

    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
    this.setTooltip( 'Match any character passed in as input' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "atom" );
  },

  mutationToDom ( this: AtomCharacterBlock ): Element {
    if ( !this.isDeadOrDying() ) {
      // If we call finalizeConnections here without disabling events, we get into
      // an event loop.
      Blockly.Events.disable();
      this.finalizeConnections();
      if ( this instanceof Blockly.BlockSvg ) this.initSvg();
      Blockly.Events.enable();
    }

    const container = Blockly.utils.xml.createElement( 'mutation' );
    container.setAttribute( 'items', `${ this.itemCount }` );
    return container;
  },

  domToMutation ( this: AtomCharacterBlock, xmlElement: Element ): void {
    if ( xmlElement.getAttribute( 'inputs' ) ) {
      this.deserializeInputs( xmlElement );
    } else {
      this.deserializeCounts( xmlElement );
    }
  },

  deserializeInputs ( this: AtomCharacterBlock, xmlElement: Element ): void {
    const items = xmlElement.getAttribute( 'inputs' );
    if ( items ) {
      const inputNames = items.split( ',' );
      this.inputList = [];
      inputNames.forEach( ( name ) => {
        const input = this.appendValueInput( name );
        input.setAlign( Blockly.inputs.Align.RIGHT );
      } );
      this.inputList[ 0 ].appendField( "c" );
    }
  },

  deserializeCounts ( this: AtomCharacterBlock, xmlElement: Element ): void {
    this.itemCount = Math.max(
      parseInt( xmlElement.getAttribute( 'items' ) ?? '0', 10 ),
      this.minInputs,
    );
    // minInputs are added automatically.
    for ( let i = this.minInputs; i < this.itemCount; i++ ) {
      const input = this.appendValueInput( 'c' + i );
      input.setAlign( Blockly.inputs.Align.RIGHT );
    }
  },

  saveExtraState: function ( this: AtomCharacterBlock ): { itemCount: number } {
    if ( !this.isDeadOrDying() && !this.isCorrectlyFormatted() ) {
      // If we call finalizeConnections here without disabling events, we get
      // into an event loop.
      Blockly.Events.disable();
      this.finalizeConnections();
      if ( this instanceof Blockly.BlockSvg ) this.initSvg();
      Blockly.Events.enable();
    }

    return {
      itemCount: this.itemCount,
    };
  },

  loadExtraState: function (
    this: AtomCharacterBlock,
    state: { itemCount?: number;[ x: string ]: unknown } | string,
  ) {
    if ( typeof state === 'string' ) {
      this.domToMutation( Blockly.utils.xml.textToDom( state ) );
      return;
    }

    this.itemCount = state[ 'itemCount' ] ?? 0;
    // minInputs are added automatically.
    for ( let i = this.minInputs; i < this.itemCount; i++ ) {
      const input = this.appendValueInput( 'c' + i );
      input.setAlign( Blockly.inputs.Align.RIGHT );
    }
  },

  findInputIndexForConnection (
    this: AtomCharacterBlock,
    connection: Blockly.Connection,
  ): number | null {
    if (
      !connection.targetConnection ||
      connection.targetBlock()?.isInsertionMarker()
    ) {
      // This connection is available.
      return null;
    }

    let connectionIndex = -1;
    for ( let i = 0; i < this.inputList.length; i++ ) {
      if ( this.inputList[ i ].connection == connection ) {
        connectionIndex = i;
      }
    }

    if ( connectionIndex == this.inputList.length - 1 ) {
      // This connection is the last one and already has a block in it, so
      // we should add a new connection at the end.
      return this.inputList.length + 1;
    }

    const nextInput = this.inputList[ connectionIndex + 1 ];
    const nextConnection = nextInput?.connection?.targetConnection;
    if (
      nextConnection &&
      !nextConnection.getSourceBlock().isInsertionMarker()
    ) {
      return connectionIndex + 1;
    }

    // Don't add new connection.
    return null;
  },

  onPendingConnection (
    this: AtomCharacterBlock,
    connection: Blockly.Connection,
  ): void {
    const insertIndex = this.findInputIndexForConnection( connection );
    if ( insertIndex == null ) {
      return;
    }
    const input = this.appendValueInput(
      `c${ Blockly.utils.idGenerator.genUid() }`,
    );
    input.setAlign( Blockly.inputs.Align.RIGHT );
    this.moveNumberedInputBefore( this.inputList.length - 1, insertIndex );
  },

  finalizeConnections ( this: AtomCharacterBlock ): void {
    const targetConns = this.removeUnnecessaryEmptyConns(
      this.inputList.map( ( i ) => i.connection?.targetConnection ),
    );
    this.tearDownBlock();
    this.addItemInputs( targetConns );
    this.itemCount = targetConns.length;
  },

  tearDownBlock ( this: AtomCharacterBlock ): void {
    for ( let i = this.inputList.length - 1; i >= 0; i-- ) {
      this.removeInput( this.inputList[ i ].name );
    }
  },

  removeUnnecessaryEmptyConns (
    targetConns: Array<Blockly.Connection | undefined | null>,
  ): Array<Blockly.Connection | undefined | null> {
    const filteredConns = [ ...targetConns ];
    for ( let i = filteredConns.length - 1; i >= 0; i-- ) {
      if ( !filteredConns[ i ] && filteredConns.length > this.minInputs ) {
        filteredConns.splice( i, 1 );
      }
    }
    return filteredConns;
  },

  addItemInputs (
    this: AtomCharacterBlock,
    targetConns: Array<Blockly.Connection | undefined | null>,
  ): void {
    const input = this.addFirstInput();
    const firstConn = targetConns[ 0 ];
    if ( firstConn ) input.connection?.connect( firstConn );

    for ( let i = 1; i < targetConns.length; i++ ) {
      const input = this.appendValueInput( `c${ i }` );
      // input.setAlign(Blockly.inputs.Align.RIGHT);
      const targetConn = targetConns[ i ];
      if ( targetConn ) input.connection?.connect( targetConn );
    }
  },

  addFirstInput ( this: AtomCharacterBlock ): Blockly.Input {
    const input = this.appendValueInput( 'c0' )
      .setCheck( 'Character' )
      .appendField( 'Character', 'label' );
    // input.connection!.setShadowState( {
    //   type: 'character_literal',
    //   fields: { v: '' }
    // } );
    return input;
  },

  isCorrectlyFormatted ( this: AtomCharacterBlock ): boolean {
    for ( let i = 0; i < this.inputList.length; i++ ) {
      if ( this.inputList[ i ].name !== `c${ i }` ) return false;
    }
    return true;
  },
};
Blockly.Blocks[ "atom_character" ] = ATOM_CHARACTER;

Blockly.Blocks[ "atom_capturing_group" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Capturing Group', 'label' );
    this.appendDummyInput( 'negate' )
      .appendField( new Blockly.FieldCheckbox( false, this.validate.bind( this ) ), 'negate' )
      .setVisible( false );
    this.appendStatementInput( 'capture' )
      .setCheck( 'Atom' );
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
    this.setTooltip( 'Groups a subpattern, allowing you to apply a quantifier to the entire group or use disjunctions within it. It memorizes information about the subpattern match, so that you can refer back to it later with a backreference, or access the information through the match results' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "atom" );
  },
  validate: function ( this: Blockly.Block, newValue: string ) {
    var n = newValue == "TRUE" ? "Non-" : ""
    this.getField( 'label' )!.setValue( `${ n }Capturing Group`, true )
    if ( newValue == "TRUE" ) {
      this.setTooltip( 'Groups a subpattern, allowing you to apply a quantifier to the entire group or use disjunctions within it. It acts like the grouping operator in JavaScript expressions, and unlike capturing groups, it does not memorize the matched text, allowing for better performance and avoiding confusion when the pattern also contains useful capturing groups' ); this.setHelpUrl( '' );
    } else {
      this.setTooltip( 'Groups a subpattern, allowing you to apply a quantifier to the entire group or use disjunctions within it. It memorizes information about the subpattern match, so that you can refer back to it later with a backreference, or access the information through the match results' );
    }
  }
};

Blockly.Blocks[ 'atom_flag_modifier' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Modifier' );
    this.appendStatementInput( 'capture' )
      .setCheck( 'Atom' )
      .appendField( 'Pattern' );
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
    this.setTooltip( 'Enable or disable i, m, and s flags for this pattern only.' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( 'atom' );
    applyRegexFlagModifierMutator( this );
  },
  onchange: function ( this: Blockly.Block ) {
    const rows = getRegexFlagModifierRows( this );
    const flags = rows.map( ( row ) => row.flag );
    const hasDuplicates = new Set( flags ).size !== flags.length;
    const warning = rows.length === 0
      ? 'Add at least one flag to enable or disable.'
      : hasDuplicates
        ? 'Each modifier flag can only appear once.'
        : null;
    this.setWarningText( warning, 'regex-flag-modifier' );
  },
};


Blockly.Blocks[ "atom_named_capturing_group" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Named Capturing Group' )
      .appendField( new Blockly.FieldTextInput( 'name' ), 'back_name' );
    this.appendStatementInput( 'capture' )
      .setCheck( 'Atom' );
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
    this.setTooltip( 'A particular kind of capturing group that allows you to give a name to the group. The group\'s matching result can later be identified by this name instead of by its index in the pattern' ); this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "atom" );
  }
};

Blockly.Blocks[ "atom_backreference" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Backreference' )
      .appendField( new Blockly.FieldNumber( 1, 1, Infinity, 1 ), 'backref' );
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
    this.setTooltip( 'Match the same text as previously matched by a capturing group' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "atom" );
  }
};

Blockly.Blocks[ "atom_named_backreference" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Named Backreferene' )
      .appendField( new Blockly.FieldTextInput( 'name' ), 'back_name' );
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
    this.setTooltip( 'Refers to the submatch of a previous named capturing group and matches the same text as that group' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "atom" );

  }
};

Blockly.Blocks[ "atom_wildcard" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Wildcard' );
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
    this.setTooltip( 'Matches any character except line terminators' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "atom" );
  }
};

Blockly.Blocks[ "atom_character_class" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Character Range', 'label' );
    this.appendDummyInput( 'negate' )
      .appendField( new Blockly.FieldCheckbox( false, this.validate.bind( this ) ), 'negate' )
      .setVisible( false );
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
    this.setTooltip( 'Matches any character in a custom set of characters.' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "atom" );
  },
  validate: function ( this: Blockly.Block, newValue: string ) {
    var n = newValue == "TRUE" ? "Compliment " : ""
    this.getField( 'label' )!.setValue( `${ n }Character Range`, true );
    if ( newValue == "FALSE" ) {
      this.setTooltip( 'Matches any character in a custom set of characters.' );
    } else {
      this.setTooltip( 'Matches any character not in a custom set of characters.' );
    }
  }
};

/* ----- Assertions ----- */
// Assertions are constructs that test whether the string meets a certain condition at 
// the specified position, but do not consume characters. Assertions cannot be quantified.

Blockly.Blocks[ "assertion_start" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Start Of Line' );
    this.setInputsInline( true )
    this.setPreviousStatement( true, [ 'Assertion', 'Atom' ] );
    this.setNextStatement( true, [ 'Assertion', 'Atom' ] );
    this.setTooltip( 'Assert that the position has to be at the start of the line' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "assertion" );

  }
};

Blockly.Blocks[ "assertion_end" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'End Of Line' );
    this.setInputsInline( true )
    this.setPreviousStatement( true, [ 'Assertion', 'Atom' ] );
    this.setNextStatement( true, [ 'Assertion', 'Atom' ] );
    this.setTooltip( 'Assert that the position has to be at the end of the line' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "assertion" );

  }
};

Blockly.Blocks[ "assertion_lookahead" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Lookahead', 'label' );
    this.appendDummyInput( 'negate' )
      .appendField( new Blockly.FieldCheckbox( false, this.validate.bind( this ) ), 'negate' )
      .setVisible( false );
    this.appendStatementInput( 'capture' )
      .setCheck( 'Atom' );
    this.setPreviousStatement( true, [ 'Assertion', 'Atom' ] );
    this.setNextStatement( true, [ 'Assertion', 'Atom' ] );
    this.setTooltip( 'Attempts to match the subsequent input with the given pattern, but it does not consume any of the input — if the match is successful, the current position in the input stays the same' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "assertion" );
  },
  validate: function ( this: Blockly.Block, newValue: string ) {
    var n = newValue == "TRUE" ? "Negative " : ""
    this.getField( 'label' )!.setValue( `${ n }Lookahead`, true )
  }
};

Blockly.Blocks[ "assertion_lookbehind" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Lookbehind', 'label' );
    this.appendDummyInput( 'negate' )
      .appendField( new Blockly.FieldCheckbox( false, this.validate.bind( this ) ), 'negate' )
      .setVisible( false );
    this.appendStatementInput( 'capture' )
      .setCheck( 'Atom' );
    this.setPreviousStatement( true, [ 'Assertion', 'Atom' ] );
    this.setNextStatement( true, [ 'Assertion', 'Atom' ] );
    this.setTooltip( 'Attempts to match the previous input with the given pattern, but it does not consume any of the input — if the match is successful, the current position in the input stays the same. It matches each atom in its pattern in the reverse order' ); this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "assertion" );

  },
  validate: function ( this: Blockly.Block, newValue: string ) {
    var n = newValue == "TRUE" ? "Negative " : ""
    this.getField( 'label' )!.setValue( `${ n }Lookbehind`, true )
  }
};

Blockly.Blocks[ "assertion_word_boundary" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Word Boundary', "label" )
    this.appendDummyInput( 'negate' )
      .appendField( new Blockly.FieldCheckbox( false, this.validate.bind( this ) ), 'negate' )
      .setVisible( false );
    this.setPreviousStatement( true, [ 'Assertion', 'Atom' ] );
    this.setNextStatement( true, [ 'Assertion', 'Atom' ] );
    this.setTooltip( 'Assert that the position is a word boundary' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "assertion" );
  },
  validate: function ( this: Blockly.Block, newValue: string ) {
    var n = newValue == "TRUE" ? "Not " : ""
    this.getField( 'label' )!.setValue( `${ n }Word Boundary`, true );
    if ( newValue == "FALSE" ) {
      this.setTooltip( 'Assert that the position is a word boundary' );
    } else {
      this.setTooltip( 'Assert that the position is a not word boundary' );
    }
  }
};


/* ----- "Other Features" ----- */
// These features do not specify any pattern themselves, but are used to compose patterns.
// TODO ADD DYNAMIC SHITE
Blockly.Blocks[ 'atom_disjunction' ] = {
  init: function () {
    this.appendStatementInput( 'capture' )
      .setCheck( 'Atom' )
      .appendField( 'Or' );
    this.setInputsInline( true )
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
    this.setTooltip( 'Matches any of a set of alternatives.' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "atom" );
  }
}



// TODO
/*
*?       zero or more (lazy)
+?       one or more (lazy)
??       zero or one (lazy)
{n,m}?   lazy version of bounded

Greedy matches as much as possible. 
Lazy matches as little as possible. 
They’re identical in what they can match, but very different in which match they prefer.

*/
Blockly.Blocks[ 'atom_quantifier' ] = {
  init: function () {
    this.appendDummyInput( 'val' )
      .appendField( new Blockly.FieldDropdown( [
        [ 'Optional', 'OPT' ],
        [ 'One or More', 'OOM' ],
        [ 'Zero or More', 'ZOM' ],
        [ 'Between', 'BT' ],
        [ 'At Least', 'ATL' ],
        [ 'Exactly', 'EX' ]
      ], this.validate.bind( this ) ), 'q_type' );
    this.appendStatementInput( 'capture' )
      .setCheck( 'Atom' );
    this.setInputsInline( false )
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
    this.setTooltip( '' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "atom" );

  },

  validate: function ( this: Blockly.Block, newValue: string ) {
    var inp = this.getInput( 'val' )!;
    inp.removeField( "mn", true );
    inp.removeField( "mx", true );
    inp.removeField( "and_lbl", true );
    var mn = new Blockly.FieldNumber( 0, 0, Infinity, 1 );
    var mx = new Blockly.FieldNumber( 0, 0, Infinity, 1 );


    switch ( newValue ) {
      case "ZOM":
      case "OOM":
      case "OPT":
        break;

      case "ATL":
      case "EX":
        inp.appendField( mn, 'mn' );
        break;

      case "BT":
        inp.appendField( mn, 'mn' )
          .appendField( 'and', 'and_lbl' )
          .appendField( mx, 'mx' );
        break;
    }
  }
}


// TODO MODIFIER


// TODO UNICODE CLASS SHIT


/* ----- Flags ----- */
// Flags are special parameters that can change the way a regular expression is interpreted 
// or the way it interacts with the input text. Each flag corresponds to one accessor property 
// on the RegExp object.

Blockly.Blocks[ 'flag_generate_indices' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Generate Indices' );
    this.setInputsInline( true )
    this.setPreviousStatement( true, 'Flag' );
    this.setNextStatement( true, 'Flag' );
    this.setTooltip( 'Adds start and end info of any match to a search' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "flag" );
  }
};

Blockly.Blocks[ 'flag_global' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Global' );
    this.setInputsInline( true )
    this.setPreviousStatement( true, 'Flag' );
    this.setNextStatement( true, 'Flag' );
    this.setTooltip( 'Test all possible matches, instead of just one' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "flag" );
  }
};

Blockly.Blocks[ 'flag_case_insensitive' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Case-Insensitive' );
    this.setInputsInline( true )
    this.setPreviousStatement( true, [ 'Flag', 'FlagModifier' ] );
    this.setNextStatement( true, [ 'Flag', 'FlagModifier' ] );
    this.setTooltip( 'Ignore the case of the characters' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "flag" );
  }
};

Blockly.Blocks[ 'flag_multiline' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Multiline' );
    this.setInputsInline( true )
    this.setPreviousStatement( true, [ 'Flag', 'FlagModifier' ] );
    this.setNextStatement( true, [ 'Flag', 'FlagModifier' ] );
    this.setTooltip( 'Allows the Start and End blocks to reference multiple lines' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "flag" );
  }
};

Blockly.Blocks[ 'flag_wildcard_all' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Wildcard All' );
    this.setInputsInline( true )
    this.setPreviousStatement( true, [ 'Flag', 'FlagModifier' ] );
    this.setNextStatement( true, [ 'Flag', 'FlagModifier' ] );
    this.setTooltip( 'Allows the Wildcard block to see newline characters' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "flag" );
  }
};

Blockly.Blocks[ 'flag_unicode' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Unicode' );
    this.setInputsInline( true )
    this.setPreviousStatement( true, 'Flag' );
    this.setNextStatement( true, 'Flag' );
    this.setTooltip( 'Allows Unicode blocks' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "flag" );
  }
};

Blockly.Blocks[ 'flag_modern_unicode' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Modern Unicode' );
    this.setInputsInline( true )
    this.setPreviousStatement( true, 'Flag' );
    this.setNextStatement( true, 'Flag' );
    this.setTooltip( 'Enables more Unicode features, but disables some others from the Unicode Flag. These flags cannot be used together.' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "flag" );
  }
};

Blockly.Blocks[ 'flag_sticky' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Sticky' );
    this.setInputsInline( true )
    this.setPreviousStatement( true, 'Flag' );
    this.setNextStatement( true, 'Flag' );
    this.setTooltip( 'When searching, start at the last indexed spot' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "flag" );
  }
};

/* ----- Escape sequences ----- */
// Escape sequences in regexes refer to any kind of syntax formed by \ followed by one or more characters.
Blockly.Blocks[ "character_literal" ] = {
  init: function () {
    this.appendDummyInput( 'str' )
      .appendField( new Blockly.FieldLabelSerializable( 'Literal' ), 'name' )
      .appendField( new Blockly.FieldTextInput( '' ), 'v' );
    this.setOutput( true, 'Character' );
    this.setTooltip( 'Matches a string, automatically escaping problematic characters' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" )
  }
};

Blockly.Blocks[ "character_digit" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Digit', 'label' );
    this.appendDummyInput( 'negate' )
      .appendField( new Blockly.FieldCheckbox( false, this.validate.bind( this ) ), 'negate' )
      .setVisible( false );
    this.setOutput( true, 'Character' );
    this.setTooltip( 'Matches any digit character' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  },
  validate: function ( this: Blockly.Block, newValue: string ) {
    var n = newValue == "TRUE" ? "Not " : ""
    this.getField( 'label' )!.setValue( `${ n }Digit`, true )
    if ( newValue == "FALSE" ) {
      this.setTooltip( 'Matches any digit character' );
    } else {
      this.setTooltip( 'Matches any non-digit character' );
    }
  }
};

Blockly.Blocks[ "character_word" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Word', 'label' );
    this.appendDummyInput( 'negate' )
      .appendField( new Blockly.FieldCheckbox( false, this.validate.bind( this ) ), 'negate' )
      .setVisible( false );
    this.setOutput( true, 'Character' );
    this.setTooltip( 'Matches any word character, where a word character includes letters (A–Z, a–z), numbers (0–9), and underscore (_)' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  },
  validate: function ( this: Blockly.Block, newValue: string ) {
    var n = newValue == "TRUE" ? "Not " : ""
    this.getField( 'label' )!.setValue( `${ n }Word`, true )
    if ( newValue == "FALSE" ) {
      this.setTooltip( 'Matches any word character, where a word character includes letters (A–Z, a–z), numbers (0–9), and underscore (_)' );
    } else {
      this.setTooltip( 'Matches any non-word character, where a word character includes letters (A–Z, a–z), numbers (0–9), and underscore (_)' );
    }
  }
};

Blockly.Blocks[ "character_whitespace" ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Whitespace', 'label' );
    this.appendDummyInput( 'negate' )
      .appendField( new Blockly.FieldCheckbox( false, this.validate.bind( this ) ), 'negate' )
      .setVisible( false );
    this.setOutput( true, 'Character' );
    this.setTooltip( 'Matches any whitespace or line terminator character' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  },
  validate: function ( this: Blockly.Block, newValue: string ) {
    var n = newValue == "TRUE" ? "Not " : ""
    this.getField( 'label' )!.setValue( `${ n }Whitespace`, true );
    if ( newValue == "FALSE" ) {
      this.setTooltip( 'Matches any whitespace or line terminator character' );
    } else {
      this.setTooltip( 'Matches any non-whitespace or line terminator character' );
    }
  }
};

Blockly.Blocks[ 'character_form_feed' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Form Feed' );
    this.setOutput( true, 'Character' );
    this.setTooltip( '' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  }
}

Blockly.Blocks[ 'character_new_line' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'New Line' );
    this.setOutput( true, 'Character' );
    this.setTooltip( '' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  }
}

Blockly.Blocks[ 'character_carriage_return' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Carriage Return' );
    this.setOutput( true, 'Character' );
    this.setTooltip( '' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  }
}

Blockly.Blocks[ 'character_tab' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Tab' );
    this.setOutput( true, 'Character' );
    this.setTooltip( '' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  }
}

Blockly.Blocks[ 'character_line_tab' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Vertical Whitespace' );
    this.setOutput( true, 'Character' );
    this.setTooltip( '' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  }
}

Blockly.Blocks[ 'character_null' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Null' );
    this.setOutput( true, 'Character' );
    this.setTooltip( 'Represents the U+0000 NUL character' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  }
}

Blockly.Blocks[ 'character_control' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Control Character' )
      .appendField( new SingleAlphaFieldInput( 'A' ), 'cc' );
    this.setOutput( true, 'Character' );
    this.setTooltip( 'Represents the control character with value equal to the letter\'s character value modulo 32.' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  }
}

Blockly.Blocks[ 'character_hex' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Hex Character' )
      .appendField( new HexFieldInput( '00', undefined, { inputLength: 2 } ), 'h' );
    this.setOutput( true, 'Character' );
    this.setTooltip( 'Represents the character with the given hexadecimal Unicode code point.' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  }
}

Blockly.Blocks[ 'character_unicode' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Unicode Character' )
      .appendField( new HexFieldInput( '0000', undefined, { inputLength: 4 } ), 'u' );
    this.setOutput( true, 'Character' );
    this.setTooltip( 'Represents the character with the given hexadecimal Unicode code point.' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  }
}

Blockly.Blocks[ 'character_unicode_property' ] = {
  init: function () {
    this.appendDummyInput( 'label' )
      .appendField( 'Unicode Property', 'label' )
      .appendField( new UnicodePropertyFieldInput( 'Alphabetic' ), 'property' );
    this.appendDummyInput( 'value_input' )
      .appendField( '=' )
      .appendField( new UnicodePropertyValueFieldInput( 'Letter' ), 'property_value' )
      .setVisible( false );
    this.appendDummyInput( 'negate' )
      .appendField( new Blockly.FieldCheckbox( false, this.validate.bind( this ) ), 'negate' )
      .setVisible( false );
    this.setInputsInline( true );
    this.setOutput( true, 'Character' );
    this.setTooltip( 'Enter a binary property or a General_Category, Script, or Script_Extensions property. Non-binary properties need a value.' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  },
  onchange: function ( this: Blockly.Block ) {
    const property = this.getFieldValue( 'property' );
    const showValueInput = syncUnicodePropertyValueInput( this );
    const valueIsInvalid =
      showValueInput && !isValidUnicodePropertyValue( property, this.getFieldValue( 'property_value' ) );
    this.setWarningText( valueIsInvalid ? 'Enter a valid value for this Unicode property.' : null, 'unicode-property' );
  },
  validate: function ( this: Blockly.Block, newValue: string ) {
    var n = newValue == "TRUE" ? "Not " : ""
    this.getField( 'label' )!.setValue( `${ n }Unicode Property`, true )
  }
}


export default Blockly.Blocks;