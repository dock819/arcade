import { redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

function loginError(message) {
	redirect(303, '/login?error=' + encodeURIComponent(message));
}

export async function GET({ url, cookies }) {
	const expected = cookies.get('oauth_state');
	cookies.delete('oauth_state', { path: '/auth/github' });

	const state = url.searchParams.get('state');
	if (!expected || state !== expected) {
		loginError('GitHub login could not be verified');
	}

	const res = await api('/api/auth/github', null, 'POST', {
		code: url.searchParams.get('code') || '',
		redirectUri: url.origin + '/auth/github/callback'
	});
	if (res.status !== 200) {
		loginError(res.data.error || 'GitHub login failed');
	}

	cookies.set('session', res.data.token, { path: '/' });
	redirect(303, '/');
}
