import type * as Blockly from 'blockly';

export const scratchDraftKey = 'regextra-offline-match';
export const scratchTransferKey = 'regextra-offline-match-transfer';

export type WorkspaceState = ReturnType<typeof Blockly.serialization.workspaces.save>;

export function parseScratchDraft(json: string): { blocks: WorkspaceState; testText: string } {
	const draft = JSON.parse(json);
	if (
		!draft?.blocks ||
		typeof draft.blocks !== 'object' ||
		Array.isArray(draft.blocks) ||
		typeof draft.testText !== 'string'
	) {
		throw new Error('Invalid scratch workspace');
	}
	return draft;
}
