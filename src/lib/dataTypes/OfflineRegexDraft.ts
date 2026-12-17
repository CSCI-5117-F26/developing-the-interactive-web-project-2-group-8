import type * as Blockly from 'blockly';

export const toolRoutes = {
	Match: '/match',
	Substitution: '/substitution',
	Extraction: '/extraction'
} as const;

export type RegexTool = keyof typeof toolRoutes;

export function scratchDraftKey(tool: RegexTool) {
	return `regextra-offline-${tool.toLowerCase()}`;
}

export function scratchTransferKey(tool: RegexTool) {
	return `${scratchDraftKey(tool)}-transfer`;
}

export type WorkspaceState = ReturnType<typeof Blockly.serialization.workspaces.save>;

export function parseScratchDraft(json: string): {
	blocks: WorkspaceState;
	testText: string;
	template: string;
} {
	const draft = JSON.parse(json);
	if (
		!draft?.blocks ||
		typeof draft.blocks !== 'object' ||
		Array.isArray(draft.blocks) ||
		typeof draft.testText !== 'string'
	) {
		throw new Error('Invalid scratch workspace');
	}
	return {
		blocks: draft.blocks,
		testText: draft.testText,
		template: typeof draft.template === 'string' ? draft.template : ''
	};
}
