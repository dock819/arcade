import { redirect } from '@sveltejs/kit';

export function GET({ url, cookies }) {
	const state = crypto.randomUUID();
	cookies.set('oauth_state', state, { path: '/auth/github', httpOnly: true, sameSite: 'lax', maxAge: 600 });

	const params = new URLSearchParams({
		client_id: process.env.GITHUB_CLIENT_ID || '',
		redirect_uri: url.origin + '/auth/github/callback',
		scope: 'user:email',
		state: state
	});
	redirect(303, 'https://github.com/login/oauth/authorize?' + params, { external: ['https://github.com'] });
}
