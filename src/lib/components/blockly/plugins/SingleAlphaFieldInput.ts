import * as Blockly from "blockly"


export class SingleAlphaFieldInput extends Blockly.FieldTextInput {
  constructor ( value?: string | typeof Blockly.Field.SKIP_SETUP, validator?: Blockly.FieldTextInputValidator | null, config?: Blockly.FieldTextInputConfig ) {
    super( value, validator );

  }

  protected doValueUpdate_ ( newValue: string ): void {
    newValue = newValue[ 0 ].toUpperCase()
    super.doValueUpdate_( newValue )
  }

  protected doClassValidation_ ( newValue?: any ): string | null {
    if ( /\d/g.exec( newValue[ 0 ] ) ) return null;
    return newValue[ 0 ].toUpperCase();
  }

  protected showEditor_ ( _e?: Event, quietInput?: boolean, manageEphemeralFocus?: boolean ): void {
    super.showEditor_( _e, quietInput, manageEphemeralFocus );
    this.htmlInput_!.maxLength = 1;
  }

}


Blockly.fieldRegistry.register( 'single_character_field_input', SingleAlphaFieldInput );