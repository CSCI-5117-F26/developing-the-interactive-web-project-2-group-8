import { IData, IDataConsumer } from './IDataConsumer.svelte';
import CodeMirrorEditor from '#lib/components/codemirror/CodeMirrorEditor.svelte';



class TextStringData extends IData { }

class _TestStringDataConsumer extends IDataConsumer<TextStringData, CodeMirrorEditor> {
  static DefaultData = '';

  ClassName = "Input";
  protected override itemType = 'test_string' as const;

  protected override captureWorkspace () {
    return this._workspace?.getValue();
  }

  index: number = 0;


  _data: TextStringData[] = $state<TextStringData[]>( [] );
  constructor () {
    super();
  }

  protected override serializeWorkspace (): string {
    return this._workspace?.getValue() ?? '';
  }

  protected override restoreWorkspace ( data: string ): void {
    this._workspace?.setValue( data );
  }

  override create (
    name: string = "Input",
    data: string = _TestStringDataConsumer.DefaultData,
    uuid?: string
  ): TextStringData {
    if ( !this.UniqueNameChecker( name ) ) {
      name = `${ name } (${ this._data.length + 1 })`;
    }
    var workspaceData = new TextStringData( name, data, uuid );
    workspaceData.index = this._data.length;
    this._data.push( workspaceData );
    return workspaceData;
  }

  override activate ( uuid: string ): TextStringData {

    if ( this.isDirty() ) {
      console.log( "dirty" )
      this.writeData( this.activeUUID, { data: this.serializeWorkspace() } )
    }

    var r = super.activate( uuid );
    this.restoreWorkspace( r.data );
    console.log( this._workspace?.getValue() )


    return r;
  }




  override isDirty () {
    return this.getDataByUUID( this.activeUUID )?.data != this._workspace?.getValue()
  }
}

const TestStringDataConsumer = new _TestStringDataConsumer();
export { TestStringDataConsumer };