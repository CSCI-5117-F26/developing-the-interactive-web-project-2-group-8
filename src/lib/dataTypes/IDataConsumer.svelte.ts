export class IData {

  protected _name: string;
  protected _uuid: string;
  protected _data: string;

  // this is purely for the tab bar :/
  index = -1;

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


  set name ( n: string ) {
    this._name = n;
  }
  set data ( d: string ) {
    this._data = d;
  }



}

export class IDataConsumer<T extends IData, U = any> {
  ClassName: string = "";

  _data: T[] = $state( [] );
  activeUUID: string = "";

  static DefaultData: string = "";

  protected _workspace: U | null = null

  set workspace ( v: U ) {
    // TODO: There needs to be logic here for local saving
    this._workspace = v;
  }

  initializeWorkspace ( workspace: U ): T {
    if ( this.isEmpty() ) {
      this.create();
    }

    const activeItem = this.getDataByUUID( this.activeUUID ) ?? this._data[ 0 ];
    this.saveActiveWorkspace();

    this._workspace = workspace;
    this.activeUUID = activeItem.uuid;
    this.restoreWorkspace( activeItem.data );
    return activeItem;
  }

  saveActiveWorkspace (): void {
    const previousActiveItem = this.getDataByUUID( this.activeUUID );
    if ( this._workspace && previousActiveItem && this.isDirty() ) {
      this.writeData( previousActiveItem.uuid, { data: this.serializeWorkspace() } );
    }
  }

  detachWorkspace (): void {
    this.saveActiveWorkspace();
    this._workspace = null;
  }

  protected serializeWorkspace (): string {
    throw new Error( "Method not implemented." );
  }

  protected restoreWorkspace ( data: string ): void {
    throw new Error( "Method not implemented." );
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

  protected getDataByUUID ( uuid: string ) {
    return this._data.find( ( item ) => item.uuid === uuid )
  }

  protected writeData ( uuid: string, data: Partial<IData> ) {
    var i = this._data.indexOf( this.getDataByUUID( uuid )! );
    if ( i == -1 ) { return false }
    console.log( this._data[ i ] )
    if ( data.data !== undefined ) this._data[ i ].data = data.data;
    if ( data.name ) this._data[ i ].name = data.name;

    return true;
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


  isEmpty () {
    return this._data.length == 0;
  }

  isDirty (): boolean {
    return true;
  }
}