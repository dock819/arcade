import { fail, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

export function load({ locals }) {
	if (!locals.user) {
		redirect(303, '/login');
	}
}

export const actions = {
	create: async ({ locals }) => {
		const res = await api('/api/rooms', locals.token, 'POST');
		if (res.status !== 201) {
			return fail(res.status, { error: res.data.error });
		}
		redirect(303, '/games/the-mind/' + res.data.room.id);
	},

	join: async ({ request }) => {
		const form = await request.formData();
		redirect(303, '/games/the-mind/' + form.get('code'));
	}
};
