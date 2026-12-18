import { fail } from '@sveltejs/kit';
import { listPublishedWorkspaceIds, unpublishRegex } from '#lib/publicRegexes.server.ts';
import { listItems, requireUserId } from '#lib/userItems.server.ts';
import { requireId } from '#lib/validation.server.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const userId = requireUserId(locals);
<<<<<<< HEAD
	return { regexes: await listItems(userId, 'regex'), test_strings: await listItems(userId, 'test_string') };
=======
	const [regexes, test_strings, publishedWorkspaceIds] = await Promise.all([
		listItems(userId, 'regex'),
		listItems(userId, 'test_string'),
		listPublishedWorkspaceIds(userId)
	]);

	return {
		regexes,
		test_strings,
		publishedWorkspaceIds
	};
>>>>>>> b70dc70 (publishing/saving regex)
};

export const actions: Actions = {
	unpublish: async ({ locals, request }) => {
		const userId = requireUserId(locals);
		const form = await request.formData();
		const id = requireId(form.get('id'));

		if (!(await unpublishRegex(userId, id))) {
			return fail(404, { unpublishError: 'Published regex not found.' });
		}
		return { unpublished: true };
	}
};
