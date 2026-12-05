import { IData, IDataConsumer } from './IDataConsumer.svelte';
import * as Blockly from 'blockly';




class BlocklyWorkspaceData extends IData { }

class _BlocklyDataConsumer extends IDataConsumer<BlocklyWorkspaceData, Blockly.WorkspaceSvg> {
  static DefaultData =
    '{"blocks":{"languageVersion":0,"blocks":[{"type":"regex_definition","id":"6msleImMeqG;_uDgbQNB","x":10,"y":10,"deletable":false,"movable":false,"inputs":{"flags":{"block":{"type":"flag_global","id":"1iL9T[`E[hzs8[U:XKzV","next":{"block":{"type":"flag_multiline","id":"?Pmmd.*=g%^kl1lf86A7"}}}}}}]}}';

  ClassName = "Workspace";

  index: number = 0;


  _data: BlocklyWorkspaceData[] = $state<BlocklyWorkspaceData[]>( [] );
  constructor () {
    super();
  }


  override set workspace ( v: Blockly.WorkspaceSvg ) {

    super.workspace = v;
    if ( this.activeUUID )
      Blockly.serialization.workspaces.load( JSON.parse( this.getDataByUUID( this.activeUUID )!.data ), this._workspace! );

  }

  open ( uuid: string ) { }

  override create (
    name: string = "Workspace",
    data: string = _BlocklyDataConsumer.DefaultData
  ): BlocklyWorkspaceData {
    if ( !this.UniqueNameChecker( name ) ) {
      name = `${ name } (${ this._data.length + 1 })`;
    }
    var workspaceData = new BlocklyWorkspaceData( name, data );
    workspaceData.index = this._data.length;
    this._data.push( workspaceData );
    return workspaceData;
  }

  override activate ( uuid: string ): BlocklyWorkspaceData {

    if ( this.isDirty() && this._workspace ) {
      this.writeData( this.activeUUID, { data: JSON.stringify( Blockly.serialization.workspaces.save( this._workspace ) ) } )
    }

    var r = super.activate( uuid );

    // console.log( this._workspace! )
    Blockly.serialization.workspaces.load( JSON.parse( r.data ), this._workspace! );

    return r;

  }


  UniqueNameChecker ( name: string ): boolean {
    return !this._data.some( ( item ) => item.name === name );
  }


}

const BlocklyDataConsumer = new _BlocklyDataConsumer();
export { BlocklyDataConsumer };