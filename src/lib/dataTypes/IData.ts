

export class IData {
  static ClassName: string;

  _name: string;
  _uuid: string;
  _data: string;
  index: number;

  constructor ( name: string, data: string, uuid?: string ) {
    this._name = name;
    this._data = data;
    this._uuid = uuid || crypto.randomUUID();
    this.index = -1;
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