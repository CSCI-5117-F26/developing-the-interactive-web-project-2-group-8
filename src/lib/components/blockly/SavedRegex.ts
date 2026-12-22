import * as Blockly from 'blockly';
import './Blocks';
import { workspaceToRegexCode } from './BlockGenerator';

// Generate code (`/pattern/flags`) of saved regex without showing editor.
export function savedRegexToCode(data: string): string {
	const workspace = new Blockly.Workspace();
	Blockly.Events.disable();
	try {
		Blockly.serialization.workspaces.load(JSON.parse(data), workspace);
		// Stub calls saved before their definition only find it on a change event, which editor fires after loading.
		const event = new Blockly.Events.FinishedLoading(workspace);
		for (const block of workspace.getAllBlocks(false)) block.onchange?.(event);
		return workspaceToRegexCode(workspace);
	} finally {
		workspace.dispose();
		Blockly.Events.enable();
	}
}
