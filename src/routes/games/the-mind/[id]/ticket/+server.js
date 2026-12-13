import { error, json } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

export async function POST({ locals }) {
	if (!locals.user) {
		error(401, 'Log in to play');
	}
	const res = await api('/api/tickets', locals.token, 'POST');
	if (res.status !== 201) {
		error(res.status, res.data.error || 'Could not get a ticket');
	}
	return json({ ticket: res.data.ticket });
}
