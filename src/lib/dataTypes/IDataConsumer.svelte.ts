import type { IData } from "./IData";



export class IDataConsumer<T extends IData, U = any> {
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

  activate ( uuid: string, workspace: U ): T {
    var item = this._data.find( ( item ) => item.uuid === uuid );
    if ( !item ) {
      throw new Error( `No item with uuid ${ uuid } found.` );
    }
    this.activeUUID = uuid;
    return item;
  }

  reactivate ( workspace: U ): T | null {
    if ( this.activeUUID ) {
      var item = this._data.find( ( item ) => item.uuid === this.activeUUID );
      if ( !item ) {
        throw new Error( `No item with uuid ${ this.activeUUID } found.` );
      }
      this.activate( this.activeUUID, workspace )
      return item;
    }
    return null;
  }
}