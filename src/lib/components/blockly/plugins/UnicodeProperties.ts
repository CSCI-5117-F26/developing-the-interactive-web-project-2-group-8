import * as Blockly from 'blockly';
import unicodeProperties from '@unicode/unicode-18.0.0';

const generalCategories = new Set( unicodeProperties.General_Category );
const binaryProperties = new Set( unicodeProperties.Binary_Property );
const nonBinaryPropertyValues = new Map( [
  [ 'General_Category', unicodeProperties.General_Category ],
  [ 'gc', unicodeProperties.General_Category ],
  [ 'Script', unicodeProperties.Script ],
  [ 'sc', unicodeProperties.Script ],
  [ 'Script_Extensions', unicodeProperties.Script_Extensions ],
  [ 'scx', unicodeProperties.Script_Extensions ],
] );
const propertyAbbreviations = [
  'AHex', 'Alpha', 'Bidi_C', 'Bidi_M', 'CI', 'CWCF', 'CWCM', 'CWKCF', 'CWL', 'CWT', 'CWU',
  'DI', 'Dep', 'Dia', 'Ext', 'Gr_Base', 'Gr_Ext', 'Hex', 'IDC', 'IDS', 'IDSB', 'IDST', 'Ideo',
  'Join_C', 'LOE', 'NChar', 'Pat_Syn', 'Pat_WS', 'QMark', 'RI', 'SD', 'STerm', 'Term', 'UIdeo',
  'VS', 'XIDC', 'XIDS', 'LC', 'Lu', 'Ll', 'Lt', 'Lm', 'Lo', 'Mn', 'Mc', 'Me', 'Nd', 'Nl',
  'No', 'Pc', 'Pd', 'Ps', 'Pe', 'Pi', 'Pf', 'Po', 'Sm', 'Sc', 'Sk', 'So', 'Zs', 'Zl', 'Zp',
  'Cc', 'Cf', 'Cs', 'Co', 'Cn',
];
const propertyValueAbbreviations = [
  'Adlm', 'Arab', 'Armn', 'Beng', 'Bopo', 'Brah', 'Brai', 'Bugi', 'Buhd', 'Cans', 'Cari',
  'Cham', 'Cher', 'Copt', 'Cprt', 'Cyrl', 'Deva', 'Dsrt', 'Ethi', 'Geor', 'Glag', 'Goth',
  'Grek', 'Gujr', 'Guru', 'Hang', 'Hani', 'Hans', 'Hant', 'Hebr', 'Hira', 'Ital', 'Jpan',
  'Kana', 'Knda', 'Khmr', 'Laoo', 'Latn', 'Lepc', 'Limb', 'Mlym', 'Mong', 'Mymr', 'Orya',
  'Sinh', 'Syrc', 'Taml', 'Telu', 'Thaa', 'Thai', 'Tibt', 'Zinh', 'Zyyy', 'Zzzz',
];

function isValidUnicodePropertyExpression( expression: string ) {
  try {
    new RegExp( `\\p{${ expression }}`, 'u' );
    return true;
  } catch ( error ) {
    if ( error instanceof SyntaxError ) return false;
    throw error;
  }
}

const propertySuggestions = [
  ...binaryProperties,
  ...generalCategories,
  ...nonBinaryPropertyValues.keys(),
  ...propertyAbbreviations.filter( isValidUnicodePropertyExpression ),
].sort();
const propertyDataListId = 'blockly-unicode-property-suggestions';
const propertyValueDataListId = 'blockly-unicode-property-value-suggestions';

function showAutocomplete( input: HTMLInputElement | null, id: string, values: readonly string[] ) {
  if ( !input || typeof document === 'undefined' ) return;

  let list = document.getElementById( id ) as HTMLDataListElement | null;
  if ( !list ) {
    list = document.createElement( 'datalist' );
    list.id = id;
    document.body.appendChild( list );
  }
  list.replaceChildren(
    ...values.map( ( value ) => {
      const option = document.createElement( 'option' );
      option.value = value;
      return option;
    } ),
  );
  input.setAttribute( 'list', id );
}

export function isNonBinaryUnicodeProperty( property: string | null | undefined ) {
  return property ? nonBinaryPropertyValues.has( property.trim() ) : false;
}

export function isValidUnicodePropertyName( property: string | null | undefined ) {
  const name = property?.trim();
  return Boolean(
    name &&
    (
      binaryProperties.has( name ) ||
      generalCategories.has( name ) ||
      nonBinaryPropertyValues.has( name ) ||
      ( /^[A-Za-z0-9_]+$/.test( name ) && isValidUnicodePropertyExpression( name ) )
    ),
  );
}

export function isValidUnicodePropertyValue(
  property: string | null | undefined,
  value: string | null | undefined,
) {
  const propertyName = property?.trim();
  const propertyValue = value?.trim();
  if ( !propertyName || !propertyValue ) return false;
  const isCanonicalValue = nonBinaryPropertyValues.get( propertyName )?.includes( propertyValue ) ?? false;
  return isCanonicalValue || isValidUnicodePropertyExpression( `${ propertyName }=${ propertyValue }` );
}

function getPropertyValueSuggestions( property: string ) {
  const canonicalValues = nonBinaryPropertyValues.get( property ) ?? [];
  const aliases = propertyValueAbbreviations.filter(
    ( value ) => isValidUnicodePropertyExpression( `${ property }=${ value }` ),
  );
  return [ ...canonicalValues, ...aliases ].sort();
}

export function syncUnicodePropertyValueInput( block: Blockly.Block ) {
  const property = block.getFieldValue( 'property' );
  const showValueInput = isNonBinaryUnicodeProperty( property );
  const valueInput = block.getInput( 'value_input' );
  if ( !valueInput ) return showValueInput;

  if ( showValueInput && !valueInput.isVisible() ) {
    if ( !isValidUnicodePropertyValue( property, block.getFieldValue( 'property_value' ) ) ) {
      const defaultValue = property === 'General_Category' || property === 'gc' ? 'Letter' : 'Greek';
      block.setFieldValue( defaultValue, 'property_value' );
    }
  }
  if ( valueInput.isVisible() !== showValueInput ) {
    valueInput.setVisible( showValueInput );
  }
  return showValueInput;
}

export class UnicodePropertyFieldInput extends Blockly.FieldTextInput {
  constructor(
    value?: string | typeof Blockly.Field.SKIP_SETUP,
    validator?: Blockly.FieldTextInputValidator | null,
    config?: Blockly.FieldTextInputConfig,
  ) {
    super( value, validator, config );
  }

  protected doValueUpdate_( newValue: string ): void {
    super.doValueUpdate_( newValue );
    const block = this.getSourceBlock();
    if ( block?.type === 'character_unicode_property' ) {
      syncUnicodePropertyValueInput( block );
    }
  }

  protected doClassValidation_( newValue?: string ): string | null {
    const property = newValue?.trim();
    return property && isValidUnicodePropertyName( property ) ? property : null;
  }

  protected showEditor_( e?: Event, quietInput?: boolean, manageEphemeralFocus?: boolean ): void {
    super.showEditor_( e, quietInput, manageEphemeralFocus );
    showAutocomplete( this.htmlInput_, propertyDataListId, propertySuggestions );
  }
}

Blockly.fieldRegistry.register( 'unicode_property_field', UnicodePropertyFieldInput );

export class UnicodePropertyValueFieldInput extends Blockly.FieldTextInput {
  protected showEditor_( e?: Event, quietInput?: boolean, manageEphemeralFocus?: boolean ): void {
    super.showEditor_( e, quietInput, manageEphemeralFocus );
    const property = this.getSourceBlock()?.getFieldValue( 'property' )?.trim();
    showAutocomplete(
      this.htmlInput_,
      propertyValueDataListId,
      getPropertyValueSuggestions( property ?? '' ),
    );
  }
}

Blockly.fieldRegistry.register( 'unicode_property_value_field', UnicodePropertyValueFieldInput );