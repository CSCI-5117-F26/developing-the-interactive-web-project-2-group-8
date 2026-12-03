import type { IData } from "./IData";



export class IDataConsumer<T extends IData, U = any> {
  ClassName: string = "";

  _data: T[] = $state( [] );
  activeUUID: string | null = null;

  static DefaultData: string = "";

  protected _workspace: U | null = null

  set workspace ( v: U ) {
    // TODO: There needs to be logic here for local saving
    this._workspace = v;
  }




  open ( uuid: string ): void {
    throw new Error( "Method not implemented." );
  }

  create ( name: string = "", data: string = IDataConsumer.DefaultData ): T {
    throw new Error( "Method not implemented." );
  }

  activate ( uuid: string ): T {
    var item = this.getDataByUUID( uuid );
    if ( !item ) {
      throw new Error( `No item with uuid ${ uuid } found.` );
    }
    this.activeUUID = uuid;
    return item;
  }

  reactivate ( workspace: U ): T | null {
    if ( this.activeUUID ) {
      var item = this.getDataByUUID( this.activeUUID );
      if ( !item ) {
        throw new Error( `No item with uuid ${ this.activeUUID } found.` );
      }
      this.activate( this.activeUUID )
      return item;
    }
    return null;
  }

  protected getDataByUUID ( uuid: string ) {
    return this._data.find( ( item ) => item.uuid === uuid )
  }


  rename ( uuid: string ) {

  }

  close ( uuid: string ) {
    this._data = this._data.filter( ( item ) => item.uuid !== uuid );
  }

  save ( uuid: string ) {

  }

  saveAs ( uuid: string ) {

  }

  export ( uuid: string ) {

  }

  delete ( uuid: string ) {

  }
}