import { IData, IDataConsumer } from './IDataConsumer.svelte';
import * as Blockly from 'blockly';




class BlocklyWorkspaceData extends IData { }

class _BlocklyDataConsumer extends IDataConsumer<BlocklyWorkspaceData, Blockly.WorkspaceSvg> {
  static DefaultData =
    '{"blocks":{"languageVersion":0,"blocks":[{"type":"regex_definition","id":"6msleImMeqG;_uDgbQNB","x":10,"y":10,"deletable":false,"movable":false,"inputs":{"flags":{"block":{"type":"flag_global","id":"1iL9T[`E[hzs8[U:XKzV","next":{"block":{"type":"flag_multiline","id":"?Pmmd.*=g%^kl1lf86A7"}}}}}}]}}';

  ClassName = "Workspace";
  protected override itemType = 'regex' as const;

  protected override captureWorkspace () {
    return this._workspace ? JSON.stringify( Blockly.serialization.workspaces.save( this._workspace ) ) : undefined;
  }

  index: number = 0;


  _data: BlocklyWorkspaceData[] = $state<BlocklyWorkspaceData[]>( [] );
  constructor () {
    super();
  }


  override create (
    name: string = "Workspace",
    data: string = _BlocklyDataConsumer.DefaultData,
    uuid?: string
  ): BlocklyWorkspaceData {
    if ( !this.UniqueNameChecker( name ) ) {
      name = `${ name } (${ this._data.length + 1 })`;
    }
    var workspaceData = new BlocklyWorkspaceData( name, data, uuid );
    workspaceData.index = this._data.length;
    this._data.push( workspaceData );
    return workspaceData;
  }

  protected override serializeWorkspace (): string {
    return JSON.stringify( Blockly.serialization.workspaces.save( this._workspace! ) );
  }

  protected override restoreWorkspace ( data: string ): void {
    this._workspace!.clear();
    Blockly.serialization.workspaces.load( JSON.parse( data ), this._workspace! );
  }

  override activate ( uuid: string ): BlocklyWorkspaceData {
    // If no editor attached (detached opened from the library), only track the active
    // item. reactivate() loads it once the editor mounts.
    if ( this._workspace && this.isDirty() ) this.flushWorkspace( this.activeUUID );

    var r = super.activate( uuid );

    if ( this._workspace ) Blockly.serialization.workspaces.load( JSON.parse( r.data ), this._workspace );

    return r;
  }

  // override isDirty () {
  //   return this.getDataByUUID( this.activeUUID )?.data != this._workspace?.getValue()
  // }
}

const BlocklyDataConsumer = new _BlocklyDataConsumer();
export { BlocklyDataConsumer };