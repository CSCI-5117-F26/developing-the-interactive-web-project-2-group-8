import { toast } from 'svelte-sonner';

//Define ItemTypes for IDataConsumers and corresponding API routes.
export type ItemType = 'regex' | 'test_string' | 'pipeline';

const ITEM_ROUTES: Record<ItemType, string> = {
  regex: '/api/regex',
  test_string: '/api/test-string',
  pipeline: '/api/pipeline'
};

//Define custom error to send message.
class ApiError extends Error {
  constructor ( public status: number, message: string ) {
    super( message );
  }
}

const isNotFound = ( e: unknown ) => e instanceof ApiError && e.status === 404;
const isUnauthorized = ( e: unknown ) => e instanceof ApiError && e.status === 401;

//Error handler on failure.
async function apiRequest ( method: string, url: string, body?: unknown ): Promise<Response> {
  const res = await fetch( url, {
    method,
    headers: { Accept: 'application/json', ...( body === undefined ? {} : { 'Content-Type': 'application/json' } ) },
    body: body === undefined ? undefined : JSON.stringify( body )
  } );
  if ( !res.ok ) {
    const message = await res.json().then( ( b ) => b?.message, () => undefined );
    throw new ApiError( res.status, message ?? `Request failed (${ res.status })` );
  }
  return res;
}

function reportError ( action: string, e: unknown ) {
  console.error( e );
  toast.error( e instanceof ApiError ? e.message : `Could not ${ action }: server unreachable.` );
}

export class IData {

  // $state so UI reading item.name / item.data updates when they change (e.g. after rename).
  protected _name: string = $state( '' );
  protected _uuid: string;
  protected _data: string = $state( '' );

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

  //Body structure for /api/create.
  toJSON () {
    return { uuid: this._uuid, name: this._name, data: this._data };
  }



  protected _savedOnServer = false;

  // this is purely for the tab bar :/
  index = -1;

  constructor ( name: string, data: string, uuid?: string, saved?: boolean ) {
    this._name = name;
    this._data = data;
    this._uuid = uuid || crypto.randomUUID();
    this._savedOnServer = saved || uuid != undefined;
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
    this._savedOnServer = false;
  }
  set data ( d: string ) {
    this._data = d;
    this._savedOnServer = false;
  }

  get saved () {
    return this._savedOnServer;
  }

  markSaved () {
    this._savedOnServer = true;
  }
}

export class IDataConsumer<T extends IData, U = any> {
  ClassName: string = '';

  _data: T[] = $state( [] );
  activeUUID: string = '';

  popupState = $state<{
    rename: boolean;
    delete: boolean;
    saveAs: boolean;
  }>( {
    rename: false,
    delete: false,
    saveAs: false
  } );
  popupTarget = $state<{ uuid: string; name: string } | null>( null );

  //Type of item represented by consumer.
  protected itemType?: ItemType;

  protected _workspace: U | null = null

  protected _workspace: U | null = null;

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
    throw new Error( 'Method not implemented.' );
  }

  protected restoreWorkspace ( data: string ): void {
    throw new Error( 'Method not implemented.' );
  }

  // open up a saved UUID from either your library, or a public one.
  open ( uuid: string ): void {
    throw new Error( 'Method not implemented.' );
  }

  // create an instance of data on the client-side
  create ( name: string = '', data: string = IDataConsumer.DefaultData, uuid?: string ): T {
    throw new Error( 'Method not implemented.' );
  }

  // set the workspace associated with the DataConsumer to display data
  activate ( uuid: string ): T {
    var item = this.getDataByUUID( uuid );
    if ( !item ) {
      throw new Error( `No item with uuid ${ uuid } found.` );
    }
    this.activeUUID = uuid;
    return item;
  }

  protected getDataByUUID ( uuid: string ) {
    return this._data.find( ( item ) => item.uuid === uuid );
  }

  // write data to the client
  protected writeData ( uuid: string, data: Partial<IData> ) {
    var i = this._data.indexOf( this.getDataByUUID( uuid )! );
    if ( i == -1 ) {
      return false;
    }
    //console.log( this._data[ i ] );
    if ( data.data !== undefined ) this._data[ i ].data = data.data;
    if ( data.name ) this._data[ i ].name = data.name;

    return true;
  }

  rename ( uuid: string ): void {
    const item = this.getDataByUUID( uuid );
    if ( !item ) {
      throw new Error( `No item with uuid ${ uuid } found.` );
    }

    this.popupTarget = { uuid: item.uuid, name: item.name };
    this.popupState.rename = true;
  }

  saveRename ( name: string ): void {
    const item = this.popupTarget
      ? this.getDataByUUID( this.popupTarget.uuid )
      : undefined;
    if ( !item ) {
      throw new Error( 'Cannot rename a tab that no longer exists.' );
    }

    const trimmedName = name.trim().slice( 0, 120 );
    if ( !trimmedName ) {
      throw new Error( 'A tab name cannot be empty.' );
    }

    item.name = trimmedName;
    this._data = [ ...this._data ];
    this.closeAllPopups();
  }

  closeAllPopups (): void {
    for ( const key of Object.keys( this.popupState ) as ( keyof typeof this.popupState )[] ) {
      this.popupState[ key ] = false;
    }
    this.popupTarget = null;
  }

  close ( uuid: string ) {
    this._data = this._data.filter( ( item ) => item.uuid !== uuid );
  }

  // Save onto the server
  save ( uuid: string ) { }

  // save onto the server under a different name
  saveAs ( uuid: string ) { }


  export ( uuid: string ) { }

  // delete the file from the server.
  delete ( uuid: string ) { }

  // Load saved item from server into tab (same uuid, so later saves PATCH it) and activates it.
  async open ( uuid: string ): Promise<T | null> {
    if ( this.getDataByUUID( uuid ) ) return this.activate( uuid );

    try {
      const res = await apiRequest( 'GET', this.itemUrl( uuid ) );
      const saved: { id: string; name?: string; data?: string } = await res.json();
      // undefined name/data fall back to the subclass's create() defaults.
      const item = this.create( saved.name, saved.data, saved.id );
      return this.activate( item.uuid );
    } catch ( e ) {
      reportError( 'open', e );
      return null;
    }
  }

  create ( name: string = "", data: string = IDataConsumer.DefaultData, uuid?: string ): T {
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

  /**
   * Detach from the editor before destroyed (nav away) => copy contents into
   * the active item so unsaved edits survive, then drop reference.
   * open() and activate() only update data, reactivate() loads the active item into the next editor.
   */
  detach () {
    if (this.activeUUID) this.flushWorkspace(this.activeUUID);
    this._workspace = null;
  }

  /**
   * Reattach to a new mounted editor and load the active item into it.
   * activeUUID is cleared first so activate() doesn't flush the empty editor over the item's data.
   */
  reactivate ( workspace: U ): T | null {
    this.workspace = workspace;
    const uuid = this.activeUUID;
    if ( !uuid ) return null;
    this.activeUUID = "";
    return this.activate( uuid );
  }

  protected getDataByUUID ( uuid: string ) {
    return this._data.find( ( item ) => item.uuid === uuid )
  }

  protected writeData ( uuid: string, data: Partial<T> ) {
    var i = this._data.indexOf( this.getDataByUUID( uuid )! );
    if ( i == -1 ) { return false }
    console.log( this._data[ i ] )
    if ( data.data !== undefined ) this._data[ i ].data = data.data;
    if ( data.name ) this._data[ i ].name = data.name;

    return true;
  }


  // Serialized editor contents. undefined => nothing to capture.
  protected captureWorkspace (): string | undefined {
    return undefined;
  }

  // Copy editor contents into item if it's the one being edited.
  protected flushWorkspace ( uuid: string ) {
    if ( uuid !== this.activeUUID ) return;
    const data = this.captureWorkspace();
    if ( data !== undefined ) this.writeData( uuid, { data } as Partial<T> );
  }

  protected itemUrl ( uuid: string ) {
    if ( !this.itemType ) throw new Error( `${ this.ClassName } consumer has no itemType set.` );
    return `${ ITEM_ROUTES[ this.itemType ] }/${ uuid }`;
  }

  // Rename local object, and on server if logged in and the item exists there.
  async rename ( uuid: string, name?: string ): Promise<boolean> {
    const item = this.getDataByUUID( uuid );
    if ( !item ) return false;

    const newName = ( name ?? prompt( 'Rename to:', item.name ) )?.trim();
    if ( !newName || newName === item.name ) return false;

    try {
      await apiRequest( 'PATCH', this.itemUrl( uuid ), { name: newName } );
    } catch ( e ) {
      // 404 => never saved, 401 => not logged in, so only rename locally.
      if ( !isNotFound( e ) && !isUnauthorized( e ) ) {
        reportError( 'rename', e );
        return false;
      }
    }
    this.writeData( uuid, { name: newName } as Partial<T> );
    return true;
  }

  close ( uuid: string ) {
    this._data = this._data.filter( ( item ) => item.uuid !== uuid );
  }

  // Update the saved item, or create it on first save.
  async save ( uuid: string ): Promise<boolean> {
    const item = this.getDataByUUID( uuid );
    if ( !item ) return false;
    this.flushWorkspace( uuid );

    try {
      try {
        await apiRequest( 'PATCH', this.itemUrl( uuid ), { name: item.name, data: item.data } );
      } catch ( e ) {
        if ( !isNotFound( e ) ) throw e;
        await apiRequest( 'POST', '/api/create', { type: this.itemType, ...item.toJSON() } );
      }
    } catch ( e ) {
      reportError( 'save', e );
      return false;
    }
    toast.success( `Saved "${ item.name }"` );
    return true;
  }

  // Save copy of item under new id and name, open it in new tab, and switch to it if source was active.
  async saveAs ( uuid: string, name?: string ): Promise<T | null> {
    const item = this.getDataByUUID( uuid );
    if ( !item ) return null;
    this.flushWorkspace( uuid );

    const newName = ( name ?? prompt( 'Save copy as:', `${ item.name } (copy)` ) )?.trim();
    if ( !newName ) return null;

    const copy = this.create( newName, item.data );
    try {
      await apiRequest( 'POST', '/api/create', { type: this.itemType, ...copy.toJSON() } );
    } catch ( e ) {
      this.close( copy.uuid );
      reportError( 'save a copy', e );
      return null;
    }
    if ( uuid === this.activeUUID ) this.activate( copy.uuid );
    toast.success( `Saved copy "${ copy.name }"` );
    return copy;
  }

  export ( uuid: string ) {

  }

  // Deletes saved item (if exists) and close tab.
  async delete ( uuid: string ): Promise<boolean> {
    const item = this.getDataByUUID( uuid );
    if ( !item ) return false;
    if ( !confirm( `Delete "${ item.name }"? This cannot be undone.` ) ) return false;

    try {
      await apiRequest( 'DELETE', this.itemUrl( uuid ) );
    } catch ( e ) {
      if ( !isNotFound( e ) ) {
        reportError( 'delete', e );
        return false;
      }
    }
    this.close( uuid );
    toast.success( `Deleted "${ item.name }"` );
    return true;
  }


  isEmpty () {
    return this._data.length == 0;
  }

  isDirty (): boolean {
    return true;
  }
}
