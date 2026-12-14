import type { PageServerLoad } from './$types';
import { listItems, requireUserId } from '#lib/userItems.server.ts';

export const load: PageServerLoad = async ({ locals }) => {
	const userId = requireUserId(locals);
	return {
		regexes: await listItems(userId, 'regex'),
		test_strings: await listItems(userId, 'test_string')
	};
};
