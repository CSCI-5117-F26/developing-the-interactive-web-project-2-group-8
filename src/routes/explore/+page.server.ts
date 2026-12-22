import { listPublicRegexes } from '#lib/publicRegexes.server.ts';
import type { PageServerLoad } from './$types';

const LIMIT_OPTIONS = [10, 20, 50];
const DEFAULT_LIMIT = 20;

export const load: PageServerLoad = async ({ setHeaders, url }) => {
	setHeaders({ 'cache-control': 'no-store' });

	const requestedLimit = Number(url.searchParams.get('limit'));
	const limit = LIMIT_OPTIONS.includes(requestedLimit) ? requestedLimit : DEFAULT_LIMIT;

	return {
		regexes: await listPublicRegexes(limit),
		limit,
		limitOptions: LIMIT_OPTIONS
	};
};
