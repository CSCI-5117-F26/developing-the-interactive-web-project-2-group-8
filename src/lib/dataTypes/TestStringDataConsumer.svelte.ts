import { IData, IDataConsumer } from './IDataConsumer.svelte';
import CodeMirrorEditor from '#lib/components/codemirror/CodeMirrorEditor.svelte';



class TextStringData extends IData { }

class _TestStringDataConsumer extends IDataConsumer<TextStringData, CodeMirrorEditor> {
  static DefaultData = '';

  ClassName = "Input";

  index: number = 0;


  _data: TextStringData[] = $state<TextStringData[]>( [] );
  constructor () {
    super();
  }

  override set workspace ( v: CodeMirrorEditor ) {

    super.workspace = v;
    if ( this.activeUUID )
      this.activate( this.activeUUID )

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

    if ( this.isDirty() ) {
      this.writeData( this.activeUUID, { data: this._workspace?.getValue() } )
    }

    var r = super.activate( uuid );
    this._workspace?.setValue( r.data );
    console.log( "workspace value", this._workspace?.getValue() )


    return r;
  }


  UniqueNameChecker ( name: string ): boolean {
    return !this._data.some( ( item ) => item.name === name );
  }

  override isDirty () {
    return this.getDataByUUID( this.activeUUID )?.data != this._workspace?.getValue()
  }
}

const TestStringDataConsumer = new _TestStringDataConsumer();
export { TestStringDataConsumer };