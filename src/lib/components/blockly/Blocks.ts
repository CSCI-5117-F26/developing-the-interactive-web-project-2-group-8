import * as Blockly from 'blockly';
import { SingleAlphaFieldInput } from './plugins/SingleAlphaFieldInput';
import { HexFieldInput } from './plugins/HexFieldInput';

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


/* ----- Atoms ----- */
// Atoms are the most basic units of a regular expression. Each atom consumes zero 
// or more characters in the string, and either fails the match or allows the pattern 
// to continue matching with the next atom.

Blockly.Blocks[ "atom_literal" ] = {
  init: function () {
    this.appendDummyInput( 'str' )
      // .setCheck( 'String' )
      .appendField( new Blockly.FieldLabelSerializable( 'Literal' ), 'name' )
      .appendField( new Blockly.FieldTextInput( 'hello, world!' ), 'v' );
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
    this.setTooltip( 'Matches a string, automatically escaping problematic characters' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "atom" )

  }
};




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
  },
  // These are the decompose and compose functions for the lists_create_with block.
  decompose: function ( workspace: Blockly.WorkspaceSvg ) {
    // This is a special sub-block that only gets created in the mutator UI.
    // It acts as our "top block"
    var topBlock = workspace.newBlock( 'lists_create_with_container' );
    topBlock.initSvg();

    // Then we add one sub-block for each item in the list.
    var connection = topBlock.getInput( 'STACK' ).connection;
    for ( var i = 0; i < this.itemCount_; i++ ) {
      var itemBlock = workspace.newBlock( 'lists_create_with_item' );
      itemBlock.initSvg();
      connection.connect( itemBlock.previousConnection );
      connection = itemBlock.nextConnection;
    }

    // And finally we have to return the top-block.
    return topBlock;
  },

  // The container block is the top-block returned by decompose.
  compose: function ( topBlock: Blockly.BlockSvg ) {
    // First we get the first sub-block (which represents an input on our main block).
    var itemBlock = topBlock.getInputTargetBlock( 'STACK' );

    // Then we collect up all of the connections of on our main block that are
    // referenced by our sub-blocks.
    // This relates to the saveConnections hook (explained below).
    var connections = [];
    while ( itemBlock && !itemBlock.isInsertionMarker() ) {  // Ignore insertion markers!
      connections.push( itemBlock.valueConnection_ );
      itemBlock = itemBlock.nextConnection &&
        itemBlock.nextConnection.targetBlock();
    }

    // Then we disconnect any children where the sub-block associated with that
    // child has been deleted/removed from the stack.
    for ( var i = 0; i < this.itemCount_; i++ ) {
      var connection = this.getInput( 'ADD' + i ).connection.targetConnection;
      if ( connection && connections.indexOf( connection ) == -1 ) {
        connection.disconnect();
      }
    }

    // Then we update the shape of our block (removing or adding inputs as necessary).
    // `this` refers to the main block.
    this.itemCount_ = connections.length;
    this.updateShape_();

    // And finally we reconnect any child blocks.
    for ( var i = 0; i < this.itemCount_; i++ ) {
      connections[ i ].reconnect( this, 'ADD' + i );
    }
  },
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
Blockly.Blocks[ "character_digit" ] = {
  init: function ( this: Blockly.BlockSvg ) {
    this.appendDummyInput( 'label' )
      .appendField( 'Digit', 'label' );
    this.appendDummyInput( 'negate' )
      .appendField( new Blockly.FieldCheckbox( false, this.validate.bind( this ) ), 'negate' )
      .setVisible( false );
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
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
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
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
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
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
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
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
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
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
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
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
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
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
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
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
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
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
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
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
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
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
    this.setPreviousStatement( true, 'Atom' );
    this.setNextStatement( true, 'Atom' );
    this.setTooltip( 'Represents the character with the given hexadecimal Unicode code point.' );
    this.setHelpUrl( '' );
    this.setColour( 225 );
    this.setStyle( "character" );
  }
}



export default Blockly.Blocks;