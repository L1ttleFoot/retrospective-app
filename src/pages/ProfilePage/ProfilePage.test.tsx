import {cleanup, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HttpResponse, delay, http} from 'msw';
import {Route, Routes} from 'react-router-dom';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';
import {useAuth} from '@/store/useAuth';
import {useToast} from '@/store/useToasts';
import {render} from '@/utils/testUtils';

import {ProfilePage} from './ProfilePage';

const USER = {
	id: '1',
	username: 'ivan',
	displayName: 'Иван Петров',
	token: 'token-123',
	roles: [],
	isGuest: false,
};

const renderProfile = () =>
	render(
		<Routes>
			<Route path="/profile" element={<ProfilePage />} />
			<Route path="/" element={<div>главная страница</div>} />
		</Routes>,
	);

const typeName = async (value: string) => {
	const user = userEvent.setup();
	const input = screen.getByLabelText('Отображаемое имя');

	await user.clear(input);
	if (value) {
		await user.type(input, value);
	}
	await user.click(screen.getByRole('button', {name: 'Сохранить'}));
};

type Captured = {method: string; url: string; body: unknown} | null;

const capturePatch = (response: () => Response) => {
	let captured: Captured = null;

	server.use(
		http.patch('*/api/users', async ({request}) => {
			captured = {method: request.method, url: request.url, body: await request.json()};
			return response();
		}),
	);

	return () => captured;
};

describe('ProfilePage', () => {
	beforeEach(() => {
		window.history.replaceState(null, '', '/profile');
		useAuth.setState({userData: USER, isAuth: true});
		useToast.setState({toasts: []});
	});

	afterEach(() => {
		cleanup();
		useAuth.setState({userData: undefined, isAuth: false});
		useToast.setState({toasts: []});
		window.history.replaceState(null, '', '/');
	});

	it('показывает отображаемое имя и логин', () => {
		renderProfile();

		expect(screen.getByText('Иван Петров')).toBeInTheDocument();
		expect(screen.getByText('@ivan')).toBeInTheDocument();
		expect(screen.getByLabelText('Отображаемое имя')).toHaveValue('Иван Петров');
	});

	it('пустое отображаемое имя заменяется логином', () => {
		useAuth.setState({userData: {...USER, displayName: ''}, isAuth: true});

		renderProfile();

		expect(screen.getAllByText('ivan')).toHaveLength(2);
		expect(screen.getByText('@ivan')).toBeInTheDocument();
	});

	it('отправляет обрезанное имя в PATCH /api/users', async () => {
		const getCaptured = capturePatch(() => HttpResponse.json({}));
		renderProfile();

		await typeName('  Новое имя  ');

		await waitFor(() => expect(getCaptured()).not.toBeNull());
		expect(getCaptured()?.body).toEqual({displayName: 'Новое имя'});
		expect(getCaptured()?.method).toBe('PATCH');
		expect(getCaptured()?.url).toMatch(/\/api\/users$/);
	});

	it('пустое поле отправляет пустую строку', async () => {
		const getCaptured = capturePatch(() => HttpResponse.json({}));
		renderProfile();

		await typeName('');

		await waitFor(() => expect(getCaptured()).not.toBeNull());
		expect(getCaptured()?.body).toEqual({displayName: ''});
	});

	it('ввод из одних пробелов отправляет пустую строку и очищает поле', async () => {
		const getCaptured = capturePatch(() => HttpResponse.json({}));
		renderProfile();

		await typeName('   ');

		await waitFor(() => expect(getCaptured()).not.toBeNull());
		expect(getCaptured()?.body).toEqual({displayName: ''});
		await waitFor(() => expect(screen.getByLabelText('Отображаемое имя')).toHaveValue(''));
	});

	it('после успеха поле показывает имя без пробелов по краям', async () => {
		capturePatch(() => HttpResponse.json({}));
		renderProfile();

		await typeName('  Новое имя  ');

		await waitFor(() => expect(screen.getByLabelText('Отображаемое имя')).toHaveValue('Новое имя'));
	});

	it('после успеха новое имя попадает в стор и на страницу', async () => {
		capturePatch(() => HttpResponse.json({}));
		renderProfile();

		await typeName('Новое имя');

		await waitFor(() => expect(useAuth.getState().userData?.displayName).toBe('Новое имя'));
		expect(await screen.findByText('Новое имя')).toBeInTheDocument();
		expect(useToast.getState().toasts[0]).toMatchObject({
			message: 'Имя сохранено',
			toastType: 'success',
		});
	});

	it('при 4xx показывает тост об ошибке и не меняет стор', async () => {
		const getCaptured = capturePatch(() => HttpResponse.json({message: 'error'}, {status: 400}));
		renderProfile();

		await typeName('Новое имя');

		await waitFor(() => expect(useToast.getState().toasts).toHaveLength(1));
		expect(getCaptured()?.body).toEqual({displayName: 'Новое имя'});
		expect(getCaptured()?.method).toBe('PATCH');
		expect(useToast.getState().toasts[0]).toMatchObject({
			message: 'Не удалось сохранить имя',
			toastType: 'error',
		});
		expect(useAuth.getState().userData?.displayName).toBe('Иван Петров');
	});

	it('поле отображаемого имени описано подсказкой', () => {
		renderProfile();

		expect(screen.getByLabelText('Отображаемое имя')).toHaveAccessibleDescription(
			'Так вас видят в профиле и в меню аккаунта. Если оставить пустым — покажем логин.',
		);
	});

	it('во время сохранения кнопка показывает «Сохраняем…»', async () => {
		server.use(
			http.patch('*/api/users', async () => {
				await delay(50);
				return HttpResponse.json({});
			}),
		);
		const user = userEvent.setup();
		renderProfile();

		await user.click(screen.getByRole('button', {name: 'Сохранить'}));

		expect(screen.getByRole('button', {name: 'Сохраняем…'})).toBeDisabled();
		await waitFor(() => expect(screen.getByRole('button', {name: 'Сохранить'})).toBeEnabled());
	});

	it('показывает ссылку «К доскам» и заголовок «Профиль»', () => {
		renderProfile();

		expect(screen.getByRole('link', {name: 'К доскам'})).toBeInTheDocument();
		expect(screen.getByRole('heading', {name: 'Профиль'})).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Настройки темы'})).toBeInTheDocument();
	});

	it('клик по «К доскам» возвращает на главную', async () => {
		const user = userEvent.setup();
		renderProfile();

		await user.click(screen.getByRole('link', {name: 'К доскам'}));

		expect(await screen.findByText('главная страница')).toBeInTheDocument();
		expect(window.location.pathname).toBe('/');
	});

	it('«Выйти из аккаунта» разлогинивает и ведёт на главную', async () => {
		server.use(http.get('*/api/auth/logout', () => new HttpResponse(null, {status: 200})));
		const user = userEvent.setup();
		renderProfile();

		await user.click(screen.getByRole('button', {name: 'Выйти из аккаунта'}));

		expect(await screen.findByText('главная страница')).toBeInTheDocument();
		expect(window.location.pathname).toBe('/');
		expect(useAuth.getState().isAuth).toBe(false);
	});
});
