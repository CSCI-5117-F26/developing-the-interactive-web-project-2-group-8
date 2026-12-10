import * as Blockly from "blockly"

export type FieldHexInputConfig = { inputLength?: number } & Blockly.FieldTextInputConfig;
export class HexFieldInput extends Blockly.FieldTextInput {

  inputLength_: number = 2;

  constructor ( value?: string | typeof Blockly.Field.SKIP_SETUP, validator?: Blockly.FieldTextInputValidator | null, config?: FieldHexInputConfig ) {
    super( value, validator );
    if ( config?.inputLength )
      this.inputLength_ = config.inputLength;

  }

  protected doValueUpdate_ ( newValue: string ): void {
    newValue = newValue.padStart( this.inputLength_, "0" ).toUpperCase();
    super.doValueUpdate_( newValue )
  }

  protected doClassValidation_ ( newValue?: any ): string | null {
    // i use REGEX to match the REGEX.
    if ( /[^0-9a-fA-F]/g.exec( newValue ) ) return null;
    return ( newValue as string ).padStart( this.inputLength_, "0" ).toUpperCase();
  }

  protected showEditor_ ( _e?: Event, quietInput?: boolean, manageEphemeralFocus?: boolean ): void {
    super.showEditor_( _e, quietInput, manageEphemeralFocus );
    this.htmlInput_!.maxLength = this.inputLength_;
  }

}


Blockly.fieldRegistry.register( 'hex_field_input', HexFieldInput );