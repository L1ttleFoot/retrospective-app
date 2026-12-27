import userEvent from '@testing-library/user-event';
import {HttpResponse, delay, http} from 'msw';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

import {server} from '@/src/mocks/node';
import {useAuth} from '@/store/useAuth';
import {useToast} from '@/store/useToasts';
import {act, fireEvent, render, screen, waitFor} from '@/utils/testUtils';

import {Board} from './Board';

vi.mock('@floating-ui/react-dom', async (importOriginal) => ({
	...(await importOriginal<typeof import('@floating-ui/react-dom')>()),
	useFloating: () => ({
		refs: {setReference: () => {}, setFloating: () => {}},
		strategy: 'absolute',
		x: 0,
		y: 0,
	}),
}));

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

	it('анонимный пользователь на / перенаправляется на логин', () => {
		useAuth.setState({userData: undefined, isAuth: false});

		window.history.replaceState(null, '', '/');
		render(<Board />);

		expect(window.location.pathname).toBe('/login');
		expect(screen.queryByText('Чтобы создавать доски, войдите в аккаунт.')).toBeNull();
		expect(screen.queryByRole('button', {name: 'settings'})).toBeNull();
	});

	it('обычному авторизованному на / без id показывает стартовый экран', () => {
		window.history.replaceState(null, '', '/');
		render(<Board />);

		expect(screen.getByRole('heading', {name: 'Начните обсуждение'})).toBeInTheDocument();
		expect(
			screen.getByText('Выберите доску в списке слева или создайте новую'),
		).toBeInTheDocument();
		expect(screen.getByText('Создайте доску')).toBeInTheDocument();
		expect(screen.getByText('Добавьте секции')).toBeInTheDocument();
		expect(screen.getByText('Обсуждайте и решайте')).toBeInTheDocument();
		expect(screen.queryByRole('button', {name: /Создать доску/})).toBeNull();
		expect(screen.queryByRole('button', {name: 'settings'})).toBeNull();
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
		expect(screen.queryByRole('button', {name: 'Добавить сообщение'})).toBeNull();
	});

	it('доска размечена заголовками h1/h2 и кнопкой добавления сообщения', async () => {
		server.use(
			http.get('*/api/boards/:boardId', () =>
				HttpResponse.json(
					boardResponse({sections: [{id: 's1', title: 'Плюсы', color: '#ffd700', boardId: 'b1'}]}),
				),
			),
			http.get('*/api/sections/:sectionId/messages', () => HttpResponse.json({messages: []})),
		);

		renderBoard();

		expect(await screen.findByRole('heading', {level: 1, name: 'Доска'})).toBeInTheDocument();
		expect(screen.getByRole('heading', {level: 2, name: /Плюсы/})).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Добавить сообщение'})).toBeInTheDocument();
	});

	it('владелец может закреплять и редактировать чужое сообщение без ownerId в ответе API', async () => {
		server.use(
			http.get('*/api/boards/:boardId', () =>
				HttpResponse.json(
					boardResponse({sections: [{id: 's1', title: 'Плюсы', color: '#ffd700', boardId: 'b1'}]}),
				),
			),
			http.get('*/api/sections/:sectionId/messages', () =>
				HttpResponse.json({
					messages: [
						{
							id: 'm1',
							sectionId: 's1',
							text: 'Чужое сообщение',
							authorId: 'u2',
							createdAt: '2026-12-10T12:00:00Z',
							updatedAt: '2026-12-10T12:00:00Z',
							pinnedAt: null,
							reactions: [],
						},
					],
				}),
			),
		);

		renderBoard();

		expect(await screen.findByText('Чужое сообщение')).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Закрепить сообщение'})).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Редактировать сообщение'})).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Удалить сообщение'})).toBeInTheDocument();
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
		useToast.setState({toasts: []});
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
		expect(screen.queryByRole('button', {name: 'Добавить сообщение'})).toBeNull();
		await waitFor(() =>
			expect(useToast.getState().toasts).toEqual([
				expect.objectContaining({message: 'Доска заблокирована', toastType: 'success'}),
			]),
		);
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

	it('гость по ссылке на доску видит форму входа вместо доски', async () => {
		useAuth.setState({userData: undefined, isAuth: false});
		let boardRequests = 0;
		server.use(
			http.get('*/api/boards/:boardId', () => {
				boardRequests++;
				return HttpResponse.json(boardResponse({title: 'Секретная доска'}));
			}),
		);

		renderBoard();

		expect(screen.getByLabelText('Ваше имя')).toBeInTheDocument();
		await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
		expect(boardRequests).toBe(0);
		expect(screen.queryByText('Секретная доска')).toBeNull();
	});

	it('после входа гостем открывается доска, сообщение уходит с токеном гостя', async () => {
		useAuth.setState({userData: undefined, isAuth: false});
		let boardRequests = 0;
		let authorization = '';
		server.use(
			http.post('*/api/auth/guest', () =>
				HttpResponse.json({
					id: 'g1',
					username: '',
					displayName: 'Аня',
					token: 'guest-token',
					roles: [],
					isGuest: true,
				}),
			),
			http.get('*/api/auth/refresh', () => HttpResponse.json({message: 'no'}, {status: 401})),
			http.get('*/api/auth/logout', () => new HttpResponse(null, {status: 204})),
			http.get('*/api/boards/:boardId', ({request}) => {
				boardRequests++;
				if (request.headers.get('Authorization') !== 'Bearer guest-token') {
					return HttpResponse.json({message: 'no auth'}, {status: 401});
				}
				return HttpResponse.json(
					boardResponse({
						title: 'Живая доска',
						sections: [{id: 's1', title: 'Плюсы', color: '#ffd700', boardId: 'b1'}],
					}),
				);
			}),
			http.get('*/api/sections/:sectionId/messages', () => HttpResponse.json({messages: []})),
			http.post('*/api/messages', ({request}) => {
				authorization = request.headers.get('Authorization') ?? '';
				return HttpResponse.json({id: 'm1'});
			}),
		);
		const user = userEvent.setup();
		renderBoard();

		expect(screen.getByLabelText('Ваше имя')).toBeInTheDocument();
		await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
		expect(boardRequests).toBe(0);

		await user.type(screen.getByLabelText('Ваше имя'), 'Аня');
		await user.click(screen.getByRole('button', {name: 'Войти как гость'}));

		expect(await screen.findByText('Живая доска')).toBeInTheDocument();
		expect(boardRequests).toBe(1);
		await user.click(screen.getByRole('button', {name: 'Добавить сообщение'}));
		await user.type(screen.getByLabelText('Текст нового сообщения'), 'Привет');
		await user.keyboard('{Enter}');

		await waitFor(() => expect(authorization).toBe('Bearer guest-token'));
	});

	it('гость не видит кнопку «Создать поля» на пустой доске', async () => {
		useAuth.setState({
			userData: {
				id: 'g1',
				username: '',
				displayName: 'Аня',
				token: 'guest-token',
				roles: [],
				isGuest: true,
			},
			isAuth: true,
		});
		server.use(
			http.get('*/api/boards/:boardId', () =>
				HttpResponse.json(boardResponse({title: 'Пустая доска'})),
			),
		);

		renderBoard();

		expect(await screen.findByText('Пустая доска')).toBeInTheDocument();
		expect(screen.queryByText('Создать поля')).toBeNull();
	});

	it('после входа гостя на битую доску показывается ошибка с повтором', async () => {
		useAuth.setState({userData: undefined, isAuth: false});
		let boardRequests = 0;
		server.use(
			http.post('*/api/auth/guest', () =>
				HttpResponse.json({
					id: 'g1',
					username: '',
					displayName: 'Аня',
					token: 'guest-token',
					roles: [],
					isGuest: true,
				}),
			),
			http.get('*/api/boards/:boardId', () => {
				boardRequests++;
				return HttpResponse.json({message: 'boom'}, {status: 500});
			}),
		);
		const user = userEvent.setup();
		renderBoard();

		expect(screen.getByLabelText('Ваше имя')).toBeInTheDocument();
		await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
		expect(boardRequests).toBe(0);

		await user.type(screen.getByLabelText('Ваше имя'), 'Аня');
		await user.click(screen.getByRole('button', {name: 'Войти как гость'}));

		expect(await screen.findByRole('button', {name: 'Повторить'})).toBeInTheDocument();
		expect(boardRequests).toBe(1);
	});

	it('авторизованный гость на / без id перенаправляется на логин', () => {
		useAuth.setState({
			userData: {
				id: 'g1',
				username: '',
				displayName: 'Аня',
				token: 'guest-token',
				roles: [],
				isGuest: true,
			},
			isAuth: true,
		});
		window.history.replaceState(null, '', '/');

		render(<Board />);

		expect(window.location.pathname).toBe('/login');
		expect(screen.queryByText('Чтобы создавать доски, войдите в аккаунт.')).toBeNull();
		expect(screen.queryByRole('link', {name: 'Войти'})).toBeNull();
		expect(screen.queryByRole('button', {name: 'settings'})).toBeNull();
		expect(screen.queryByRole('heading', {name: 'Начните обсуждение'})).toBeNull();
	});

	it('гость на доске открывает меню аккаунта и выходит через него', async () => {
		const modalRoot = document.createElement('div');
		modalRoot.id = 'modal-root';
		document.body.append(modalRoot);
		useAuth.setState({
			userData: {
				id: 'g1',
				username: '',
				displayName: 'Аня',
				token: 'guest-token',
				roles: [],
				isGuest: true,
			},
			isAuth: true,
		});
		let logoutCalls = 0;
		server.use(
			http.get('*/api/boards/:boardId', () =>
				HttpResponse.json(boardResponse({title: 'Гостевая доска'})),
			),
			http.get('*/api/auth/logout', () => {
				logoutCalls++;
				return new HttpResponse(null, {status: 204});
			}),
		);
		const user = userEvent.setup();
		renderBoard();

		expect(await screen.findByText('Гостевая доска')).toBeInTheDocument();
		await user.click(screen.getByRole('button', {name: 'Меню пользователя: Аня'}));

		expect(screen.getByRole('button', {name: 'Тёмная тема'})).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Выйти'})).toBeInTheDocument();
		expect(screen.queryByRole('button', {name: 'Профиль'})).not.toBeInTheDocument();

		await user.click(screen.getByRole('button', {name: 'Выйти'}));

		await waitFor(() => expect(useAuth.getState().isAuth).toBe(false));
		expect(logoutCalls).toBe(1);
		await waitFor(() => expect(window.location.pathname).toBe('/login'));
	});
});
