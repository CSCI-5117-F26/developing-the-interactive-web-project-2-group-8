import { IData } from './IData';
import { IDataConsumer } from './IDataConsumer.svelte';

export class TextStringData extends IData {
  static ClassName = "Workspace";

  constructor ( name: string, xml: string, uuid?: string ) {
    super( name, xml, uuid );
  }
}


class _TestStringDataConsumer extends IDataConsumer<TextStringData, Element> {
  static DefaultData =
    '{"blocks":{"languageVersion":0,"blocks":[{"type":"regex_definition","id":"6msleImMeqG;_uDgbQNB","x":10,"y":10,"deletable":false,"movable":false,"inputs":{"flags":{"block":{"type":"flag_global","id":"1iL9T[`E[hzs8[U:XKzV","next":{"block":{"type":"flag_multiline","id":"?Pmmd.*=g%^kl1lf86A7"}}}}}}]}}';

  ClassName = "Input";

  index: number = 0;


  _data: TextStringData[] = $state<TextStringData[]>( [] );
  constructor () {
    super();
  }
  open ( uuid: string ) { }

  override create (
    name: string = "Input",
    data: string = _TestStringDataConsumer.DefaultData
  ): TextStringData {
    if ( !this.UniqueNameChecker( name ) ) {
      name = `${ name } (${ this._data.length + 1 })`;
    }
    var workspaceData = new TextStringData( name, data );
    workspaceData.index = this._data.length;
    this._data.push( workspaceData );
    return workspaceData;
  }

  override activate ( uuid: string, workspace: Element ): TextStringData {
    var r = super.activate( uuid, workspace );
    // Blockly.serialization.workspaces.load( JSON.parse( r.data ), workspace );

    return r;
  }


  UniqueNameChecker ( name: string ): boolean {
    return !this._data.some( ( item ) => item.name === name );
  }
}

const TestStringDataConsumer = new _TestStringDataConsumer();
export { TestStringDataConsumer };