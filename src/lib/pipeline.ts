import { compileRegexCode, extractMatches, substituteMatches } from '#lib/regexOperations.ts';
import type { ActiveTheme } from '#lib/themes.ts';

export type StepMode = 'substitution' | 'extraction';

// One regex in a pipeline, referenced by id, so edits to it reach every pipeline.
export type PipelineStep = {
	// Identifies step itself, since pipeline can use same regex >1 time.
	id: string;
	regexId: string;
	mode: StepMode;
	// Replacement text (substitution) or output template (extraction).
	target: string;
};

// Referenced regex from server.
export type ResolvedRegex =
	| { status: 'loading' }
	| { status: 'ready'; name: string; code: string }
	| { status: 'error'; name?: string; message: string };

export type PipelineResult = {
	output: string;
	// Set if step could not run. output => result of the steps before.
	stopped?: { index: number; loading: boolean; message: string };
};

export const DEFAULT_TARGET: Record<StepMode, string> = { substitution: '', extraction: '$&' };

function isStep(value: unknown): value is PipelineStep {
	if (typeof value !== 'object' || value === null) return false;
	const step = value as Record<string, unknown>;
	return (
		typeof step.id === 'string' &&
		typeof step.regexId === 'string' &&
		typeof step.target === 'string' &&
		(step.mode === 'substitution' || step.mode === 'extraction')
	);
}

export function parsePipeline(data: string): PipelineStep[] {
	try {
		const steps: unknown = JSON.parse(data)?.steps;
		return Array.isArray(steps) ? steps.filter(isStep) : [];
	} catch {
		return [];
	}
}

export function serializePipeline(steps: PipelineStep[]): string {
	return JSON.stringify({ version: 1, steps });
}

// Run steps in order -> feed each one previous step output.
export function runPipeline(
	steps: PipelineStep[],
	input: string,
	lookup: (regexId: string) => ResolvedRegex
): PipelineResult {
	let output = input;
	for (const [index, step] of steps.entries()) {
		const regex = lookup(step.regexId);
		if (regex.status !== 'ready') {
			const loading = regex.status === 'loading';
			const message = loading ? 'Loading regex...' : regex.message;
			return { output, stopped: { index, loading, message } };
		}
		try {
			const run = step.mode === 'substitution' ? substituteMatches : extractMatches;
			output = run(compileRegexCode(regex.code), output, step.target);
		} catch (e) {
			const message = e instanceof Error ? e.message : 'This regex could not run.';
			return { output, stopped: { index, loading: false, message } };
		}
	}
	return { output };
}

// CSS styling based on menu theme.
export function modeStyle(mode: StepMode, theme?: ActiveTheme): string {
	const substitution = mode === 'substitution';
	if (!theme || theme.id === 'tokyo-night') {
		const color = substitution ? 'yellow' : 'green';
		return `--mode-color: var(--color-${color}-500); --mode-text: #1a1b26;`;
	}
	// Make clear sectioning based on some of the preset themes.
	if (theme.id === 'github-light-colorblind' || theme.id === 'custom') {
		return `--mode-color: ${substitution ? '#bc5f00' : '#2f7fd6'}; --mode-text: #ffffff;`;
	}
	const color = theme.blocks[substitution ? 'stub' : 'character'];
	return `--mode-color: ${color}; --mode-text: ${theme.blockText};`;
}
