


export class BlocklyWorkspaceData {
  static ClassName = "Workspace";

  private _name: string;
  private _xml: string;
  private _uuid: string;


  constructor ( name: string, xml: string, uuid?: string ) {
    this._name = name;
    this._xml = xml;
    this._uuid = uuid || crypto.randomUUID();
  }

  get name (): string {
    return this._name;
  }

  get uuid (): string {
    return this._uuid;
  }

  get xml (): string {
    return this._xml;
  }

  rename ( newName: string ): void {
    this._name = newName;
  }

  updateXml ( newXml: string ): void {
    this._xml = newXml;
  }
}