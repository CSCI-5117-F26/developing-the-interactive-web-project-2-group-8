



/*
  This class is for "local" storage. This holds any data that has not been fully sent to the server.

*/
export class IData {

  _name: string;
  _uuid: string;
  _data: string;

  // this is purely for the tab bar :/
  index: number = -1;



  constructor ( name: string, data: string, uuid?: string ) {
    this._name = name;
    this._data = data;
    this._uuid = uuid || crypto.randomUUID();
  }

  get name (): string {
    return this._name;
  }
  get uuid (): string {
    return this._uuid;
  }
  get data (): string {
    return this._data;
  }



  // static open (): void {
  //   throw new Error( "Method not implemented." );
  // }

  // static create ( name: string, data: string ): IData {
  //   throw new Error( "Method not implemented." );
  // }

  close (): void {
    throw new Error( "Method not implemented." );
  }
  save (): void {
    throw new Error( "Method not implemented." );
  }

  rename ( newName: string ): void {
    throw new Error( "Method not implemented." );
  }
  updateData ( newData: string ): void {
    throw new Error( "Method not implemented." );
  }
}