import type { SvelteComponent } from 'svelte';
import { IData } from './IData';
import { IDataConsumer } from './IDataConsumer.svelte';

export class TextStringData extends IData {
  static ClassName = "Workspace";

  constructor ( name: string, xml: string, uuid?: string ) {
    super( name, xml, uuid );
  }
}


class _TestStringDataConsumer extends IDataConsumer<TextStringData, SvelteComponent> {
  static DefaultData =
    'AAAAAAAAAAAAAAAAAAAAAAAAAAAAa';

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

  override activate ( uuid: string ): TextStringData {
    var r = super.activate( uuid );

    console.log( this._workspace )
    // this._workspace!.innerHTML = r._data;

    return r;
  }


  UniqueNameChecker ( name: string ): boolean {
    return !this._data.some( ( item ) => item.name === name );
  }
}

const TestStringDataConsumer = new _TestStringDataConsumer();
export { TestStringDataConsumer };