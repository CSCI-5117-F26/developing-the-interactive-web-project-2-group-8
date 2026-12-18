import { fail } from '@sveltejs/kit';
import { listOwnedPublicRegexes, unpublishRegex } from '#lib/publicRegexes.server.ts';
import { listItems, requireUserId } from '#lib/userItems.server.ts';
import { requireId } from '#lib/validation.server.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const userId = requireUserId(locals);
<<<<<<< HEAD
<<<<<<< HEAD
	return { regexes: await listItems(userId, 'regex'), test_strings: await listItems(userId, 'test_string') };
=======
	const [regexes, test_strings, publishedWorkspaceIds] = await Promise.all([
=======
	const [regexes, test_strings, publications] = await Promise.all([
>>>>>>> f5eb38a (add workspace deletion to my library and refine ui)
		listItems(userId, 'regex'),
		listItems(userId, 'test_string'),
		listOwnedPublicRegexes(userId)
	]);
	const savedWorkspaceIds = new Set(regexes.map((regex) => regex.id));

	return {
		regexes,
		test_strings,
		publishedWorkspaceIds: publications.map((publication) => publication.id),
		publishedCopies: publications.filter((publication) => !savedWorkspaceIds.has(publication.id))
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
