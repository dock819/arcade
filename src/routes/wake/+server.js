import { json } from '@sveltejs/kit';

const API_URL = process.env.API_URL || 'http://localhost:3000';
const REALTIME_URL = process.env.REALTIME_URL || 'ws://localhost:4000';

export async function POST() {
	await Promise.all([
		fetch(API_URL + '/health').catch(() => {}),
		fetch(REALTIME_URL.replace(/^ws/, 'http') + '/health').catch(() => {})
	]);
	return json({ ok: true });
}
