import type { IData } from "./IData";



export class IDataConsumer<T extends IData> {
  ClassName: string = "";

  _data: T[] = $state( [] );
  activeUUID: string | null = null;

  static DefaultData: string = "";

  open ( uuid: string ): void {
    throw new Error( "Method not implemented." );
  }

  create ( name: string, data: string = IDataConsumer.DefaultData ): T {
    throw new Error( "Method not implemented." );
  }

  activate ( uuid: string, workspace: any ): T {
    var item = this._data.find( ( item ) => item.uuid === uuid );
    if ( !item ) {
      throw new Error( `No item with uuid ${ uuid } found.` );
    }
    this.activeUUID = uuid;
    return item;
  }
}