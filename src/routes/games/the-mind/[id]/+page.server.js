import { error, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

export async function load({ params, locals }) {
	if (!locals.user) {
		redirect(303, '/login');
	}

	const res = await api('/api/rooms/' + params.id, locals.token);
	if (res.status !== 200) {
		error(res.status, res.data.error);
	}

	const room = res.data.room;
	const isPlayer = room.players.some((p) => p.id === locals.user.id);
	if (room.status !== 'waiting' && !isPlayer) {
		error(409, 'This game has already started');
	}

	return {
		room: room,
		realtimeUrl: process.env.REALTIME_URL || 'ws://localhost:4000'
	};
}
