import {HttpResponse, delay, http} from 'msw';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

import {server} from '@/src/mocks/node';
import {useAuth} from '@/store/useAuth';
import {render, screen} from '@/utils/testUtils';

import {Board} from './Board';

const renderBoard = () => {
	window.history.replaceState(null, '', '/?id=b1');
	render(<Board />);
};

describe('Board', () => {
	beforeEach(() => {
		vi.stubGlobal(
			'EventSource',
			class {
				addEventListener() {}
				close() {}
			},
		);
		useAuth.setState({
			userData: {id: 'u1', username: 'u', token: 't', roles: [], isGuest: false},
			isAuth: true,
		});
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		window.history.replaceState(null, '', '/');
	});

	it('показывает индикатор загрузки, пока секции не загрузились', () => {
		server.use(
			http.get('*/api/boards/:boardId/sections', async () => {
				await delay('infinite');
				return HttpResponse.json({boardTitle: '', sections: []});
			}),
		);

		renderBoard();

		expect(screen.getByRole('status')).toHaveTextContent('Загружаем доску');
		expect(screen.queryByText('Создать поля')).toBeNull();
	});

	it('показывает кнопку создания полей, когда доска действительно пуста', async () => {
		server.use(
			http.get('*/api/boards/:boardId/sections', () =>
				HttpResponse.json({boardTitle: 'Пустая доска', sections: []}),
			),
		);

		renderBoard();

		expect(await screen.findByText('Создать поля')).toBeInTheDocument();
		expect(screen.queryByRole('status')).toBeNull();
	});
});
