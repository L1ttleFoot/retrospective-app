import {HttpResponse, http} from 'msw';
import {describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';

import {loginAsGuest} from './api';

const GUEST = {
	id: 'g1',
	username: '',
	displayName: 'Аня',
	token: 'guest-token',
	roles: [],
	isGuest: true,
};

describe('loginAsGuest', () => {
	it('отправляет POST /api/auth/guest с именем и возвращает гостя', async () => {
		let pathname = '';
		let body: unknown = null;
		server.use(
			http.post('*/api/auth/guest', async ({request}) => {
				pathname = new URL(request.url).pathname;
				body = await request.json();
				return HttpResponse.json(GUEST);
			}),
		);

		const guest = await loginAsGuest({displayName: 'Аня'});

		expect(pathname).toBe('/api/auth/guest');
		expect(body).toEqual({displayName: 'Аня'});
		expect(guest).toEqual(GUEST);
	});
});
