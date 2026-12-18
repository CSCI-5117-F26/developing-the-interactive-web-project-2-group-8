import { SvelteMap } from 'svelte/reactivity';
import { savedRegexToCode } from '#lib/components/blockly/SavedRegex.ts';
import type { ResolvedRegex } from '#lib/pipeline.ts';
import { apiRequest, isNotFound } from './IDataConsumer.svelte';

// Loads saved regexes for pipelines.
// One per page visit => edit made to a regex on another page is applied.
export class RegexResolver {
	#regexes = new SvelteMap<string, ResolvedRegex>();

	get(id: string): ResolvedRegex {
		return this.#regexes.get(id) ?? { status: 'loading' };
	}

	has(id: string): boolean {
		return this.#regexes.has(id);
	}

	async load(id: string): Promise<void> {
		this.#regexes.set(id, { status: 'loading' });
		let name: string | undefined;
		try {
			const res = await apiRequest('GET', `/api/regex/${id}`);
			const saved: { name?: string; data: string } = await res.json();
			name = saved.name ?? 'Untitled';
			this.#regexes.set(id, { status: 'ready', name, code: savedRegexToCode(saved.data) });
		} catch (e) {
			console.error(e);
			const message = isNotFound(e)
				? 'This regex is no longer in your library.'
				: 'This regex could not be loaded.';
			this.#regexes.set(id, { status: 'error', name, message });
		}
	}
}
