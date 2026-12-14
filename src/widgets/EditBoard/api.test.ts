import {HttpResponse, http} from 'msw';
import {describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';

import {updateBoardStructure} from './api';

describe('updateBoardStructure', () => {
	it('отправляет PUT /api/boards/:boardId/structure и возвращает доску', async () => {
		let pathname = '';
		let payload: unknown = null;

		server.use(
			http.put('*/api/boards/:boardId/structure', async ({request}) => {
				pathname = new URL(request.url).pathname;
				payload = await request.json();
				return HttpResponse.json({
					id: 'b1',
					title: 'Новая',
					ownerId: 'u1',
					createdAt: '',
					isLocked: false,
					sections: [],
				});
			}),
		);

		const board = await updateBoardStructure({
			boardId: 'b1',
			title: 'Новая',
			sections: [{id: 's1', title: 'Плюсы', color: '#52b788'}],
		});

		expect(pathname).toBe('/api/boards/b1/structure');
		expect(payload).toEqual({
			title: 'Новая',
			sections: [{id: 's1', title: 'Плюсы', color: '#52b788'}],
		});
		expect(board.title).toBe('Новая');
	});
});
