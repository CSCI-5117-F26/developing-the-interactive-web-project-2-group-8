import { IData } from "./IData";



export class BlocklyWorkspaceData extends IData {
  static ClassName = "Workspace";



  constructor ( name: string, xml: string, uuid?: string ) {
    super( name, xml, uuid );
  }
}