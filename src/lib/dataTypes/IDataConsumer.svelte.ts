export class IData {
	protected _name: string = $state( '' );
	protected _uuid: string;
	protected _data: string;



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

	static DefaultData: string = '';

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

	isEmpty () {
		return this._data.length == 0;
	}

	isDirty (): boolean {
		return true;
	}

	UniqueNameChecker ( name: string ): boolean {
		return !this._data.some( ( item ) => item.name === name );
	}
}
