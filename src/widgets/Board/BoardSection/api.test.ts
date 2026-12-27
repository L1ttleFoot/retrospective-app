import {HttpResponse, http} from 'msw';
import {describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';

import {getReactions} from './api';

describe('BoardSection api', () => {
	it('getReactions запрашивает GET /api/reactions и возвращает массив из объекта reactions', async () => {
		const reactions = [{id: 1, name: 'thumbsUp', char: '👍'}];
		let pathname = '';
		server.use(
			http.get('*/api/reactions', ({request}) => {
				pathname = new URL(request.url).pathname;
				return HttpResponse.json({reactions});
			}),
		);

		await expect(getReactions()).resolves.toEqual(reactions);
		expect(pathname).toBe('/api/reactions');
	});
});
