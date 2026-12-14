import {HttpResponse, delay, http} from 'msw';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

import {server} from '@/src/mocks/node';
import {useAuth} from '@/store/useAuth';
import {fireEvent, render, screen} from '@/utils/testUtils';

import {Board} from './Board';

const renderBoard = () => {
	window.history.replaceState(null, '', '/?id=b1');
	render(<Board />);
};

const boardResponse = (overrides: Record<string, unknown> = {}) => ({
	id: 'b1',
	title: 'Доска',
	ownerId: 'u1',
	createdAt: '2026-12-10T12:00:00Z',
	isLocked: false,
	sections: [],
	...overrides,
});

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
			userData: {id: 'u1', username: 'u', displayName: '', token: 't', roles: [], isGuest: false},
			isAuth: true,
		});
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		window.history.replaceState(null, '', '/');
		sessionStorage.clear();
		document.getElementById('modal-root')?.remove();
	});

	it('гость: ссылка «Войти» сохраняет текущий адрес и ведёт на логин', () => {
		useAuth.setState({userData: undefined, isAuth: false});

		window.history.replaceState(null, '', '/');
		render(<Board />);

		fireEvent.click(screen.getByRole('link', {name: 'Войти'}));

		expect(sessionStorage.getItem('returnUrl')).toBe('/');
		expect(window.location.pathname).toBe('/login');
	});

	it('показывает индикатор загрузки, пока секции не загрузились', () => {
		server.use(
			http.get('*/api/boards/:boardId', async () => {
				await delay('infinite');
				return HttpResponse.json(boardResponse());
			}),
		);

		renderBoard();

		expect(screen.getByRole('status')).toHaveTextContent('Загружаем доску');
		expect(screen.queryByText('Создать поля')).toBeNull();
	});

	it('показывает кнопку создания полей, когда доска действительно пуста', async () => {
		server.use(
			http.get('*/api/boards/:boardId', () =>
				HttpResponse.json(boardResponse({title: 'Пустая доска'})),
			),
		);

		renderBoard();

		expect(await screen.findByText('Создать поля')).toBeInTheDocument();
		expect(screen.queryByRole('status')).toBeNull();
	});

	it('не показывает кнопку добавления сообщения в заблокированной доске', async () => {
		server.use(
			http.get('*/api/boards/:boardId', () =>
				HttpResponse.json(
					boardResponse({
						isLocked: true,
						sections: [{id: 's1', title: 'Плюсы', color: '#ffd700', boardId: 'b1'}],
					}),
				),
			),
			http.get('*/api/sections/:sectionId/messages', () => HttpResponse.json({messages: []})),
		);

		renderBoard();

		expect(await screen.findByText('Плюсы')).toBeInTheDocument();
		expect(screen.queryByRole('button', {name: 'add-message'})).toBeNull();
	});

	it('повторяет загрузку по кнопке после ошибки', async () => {
		let boardRequests = 0;
		server.use(
			http.get('*/api/boards/:boardId', () => {
				boardRequests++;
				return boardRequests === 1
					? HttpResponse.json({message: 'boom'}, {status: 500})
					: HttpResponse.json(boardResponse({title: 'Живая доска'}));
			}),
		);

		renderBoard();

		fireEvent.click(await screen.findByRole('button', {name: 'Повторить'}));

		expect(await screen.findByText('Создать поля')).toBeInTheDocument();
	});

	it('оптимистично переключает блокировку доски', async () => {
		let boardRequests = 0;
		server.use(
			http.get('*/api/boards/:boardId', async () => {
				boardRequests++;
				if (boardRequests > 1) await delay('infinite');
				return HttpResponse.json(
					boardResponse({sections: [{id: 's1', title: 'Плюсы', color: '#ffd700', boardId: 'b1'}]}),
				);
			}),
			http.get('*/api/sections/:sectionId/messages', () => HttpResponse.json({messages: []})),
			http.post('*/api/boards/:boardId/lock', () => new HttpResponse(null, {status: 200})),
		);

		renderBoard();

		fireEvent.click(await screen.findByRole('button', {name: 'Заблокировать'}));

		expect(await screen.findByRole('button', {name: 'Разблокировать'})).toBeInTheDocument();
		expect(screen.queryByRole('button', {name: 'add-message'})).toBeNull();
	});

	it('владелец открывает настройки доски кнопкой «Редактировать»', async () => {
		const modalRoot = document.createElement('div');
		modalRoot.id = 'modal-root';
		document.body.append(modalRoot);

		server.use(
			http.get('*/api/boards/:boardId', () =>
				HttpResponse.json(
					boardResponse({sections: [{id: 's1', title: 'Плюсы', color: '#ffd700', boardId: 'b1'}]}),
				),
			),
			http.get('*/api/sections/:sectionId/messages', () => HttpResponse.json({messages: []})),
		);

		renderBoard();

		fireEvent.click(await screen.findByRole('button', {name: 'Редактировать'}));

		expect(await screen.findByText('Настройки доски')).toBeInTheDocument();

		modalRoot.remove();
	});

	it('участник не видит кнопку «Редактировать»', async () => {
		useAuth.setState({
			userData: {id: 'u2', username: 'u2', displayName: '', token: 't', roles: [], isGuest: false},
			isAuth: true,
		});
		server.use(
			http.get('*/api/boards/:boardId', () =>
				HttpResponse.json(
					boardResponse({sections: [{id: 's1', title: 'Плюсы', color: '#ffd700', boardId: 'b1'}]}),
				),
			),
			http.get('*/api/sections/:sectionId/messages', () => HttpResponse.json({messages: []})),
		);

		renderBoard();

		expect(await screen.findByText('Плюсы')).toBeInTheDocument();
		expect(screen.queryByRole('button', {name: 'Редактировать'})).toBeNull();
	});
});
