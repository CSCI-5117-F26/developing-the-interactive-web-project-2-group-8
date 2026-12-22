import { fail } from '@sveltejs/kit';
import { listOwnedPublicRegexes, unpublishRegex } from '#lib/publicRegexes.server.ts';
import { listLibrary, requireUserId } from '#lib/userItems.server.ts';
import { requireId } from '#lib/validation.server.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const userId = requireUserId(locals);
	const [regexes, test_strings, pipelines, publications] = await Promise.all([
		listLibrary(userId, 'regex'),
		listLibrary(userId, 'test_string'),
		listLibrary(userId, 'pipeline'),
		listOwnedPublicRegexes(userId)
	]);
	const savedWorkspaceIds = new Set(regexes.files.map((regex) => regex.id));

	return {
		regexes,
		test_strings,
		pipelines,
		publishedWorkspaceIds: publications.map((publication) => publication.id),
		publishedCopies: publications.filter((publication) => !savedWorkspaceIds.has(publication.id))
	};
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
