import {fireEvent, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HttpResponse, http} from 'msw';
import {Route, Routes} from 'react-router-dom';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';
import {useAuth} from '@/store/useAuth';
import {render} from '@/utils/testUtils';

import {GuestAuth} from './GuestAuth';

const GUEST = {
	id: 'g1',
	username: '',
	displayName: 'Аня',
	token: 'guest-token',
	roles: [],
	isGuest: true,
};

const renderGuestAuth = () =>
	render(
		<Routes>
			<Route path="/" element={<GuestAuth />} />
			<Route path="/login" element={<div>страница логина</div>} />
		</Routes>,
	);

describe('GuestAuth', () => {
	beforeEach(() => {
		window.history.replaceState(null, '', '/?id=b1');
		sessionStorage.clear();
		useAuth.setState({userData: undefined, isAuth: false});
	});

	afterEach(() => {
		sessionStorage.clear();
		window.history.replaceState(null, '', '/');
		useAuth.setState({userData: undefined, isAuth: false});
	});

	it('показывает поле имени и две кнопки', () => {
		renderGuestAuth();

		expect(screen.getByLabelText('Ваше имя')).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Войти как гость'})).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Войти'})).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Настройки темы'})).toBeInTheDocument();
	});

	it('не отправляет запрос с пустым именем', async () => {
		let requests = 0;
		server.use(
			http.post('*/api/auth/guest', () => {
				requests++;
				return HttpResponse.json(GUEST);
			}),
		);
		const user = userEvent.setup();
		renderGuestAuth();

		await user.click(screen.getByRole('button', {name: 'Войти как гость'}));

		expect(await screen.findByText('Введите имя')).toBeInTheDocument();
		expect(requests).toBe(0);
	});

	it('не отправляет запрос с пустым или пробельным именем', async () => {
		let requests = 0;
		server.use(
			http.post('*/api/auth/guest', () => {
				requests++;
				return HttpResponse.json(GUEST);
			}),
		);
		const user = userEvent.setup();
		renderGuestAuth();

		await user.type(screen.getByLabelText('Ваше имя'), '   ');
		await user.click(screen.getByRole('button', {name: 'Войти как гость'}));

		expect(await screen.findByText('Введите имя')).toBeInTheDocument();
		expect(requests).toBe(0);
	});

	it('отправляет обрезанное имя и сохраняет гостя в useAuth', async () => {
		let body: unknown = null;
		server.use(
			http.post('*/api/auth/guest', async ({request}) => {
				body = await request.json();
				return HttpResponse.json(GUEST);
			}),
		);
		const user = userEvent.setup();
		renderGuestAuth();

		await user.type(screen.getByLabelText('Ваше имя'), '  Аня  ');
		await user.click(screen.getByRole('button', {name: 'Войти как гость'}));

		await waitFor(() => expect(useAuth.getState().isAuth).toBe(true));
		expect(body).toEqual({displayName: 'Аня'});
		expect(useAuth.getState().userData).toEqual(GUEST);
	});

	it('показывает ошибку и остаётся на форме при ошибке сервера', async () => {
		server.use(
			http.post('*/api/auth/guest', () => HttpResponse.json({error: 'bad'}, {status: 500})),
		);
		const user = userEvent.setup();
		renderGuestAuth();

		await user.type(screen.getByLabelText('Ваше имя'), 'Аня');
		await user.click(screen.getByRole('button', {name: 'Войти как гость'}));

		expect(await screen.findByText('Не удалось войти')).toBeInTheDocument();
		expect(useAuth.getState().isAuth).toBe(false);
	});

	it('сбрасывает ошибку сервера при изменении имени', async () => {
		server.use(
			http.post('*/api/auth/guest', () => HttpResponse.json({error: 'bad'}, {status: 500})),
		);
		const user = userEvent.setup();
		renderGuestAuth();

		await user.type(screen.getByLabelText('Ваше имя'), 'Аня');
		await user.click(screen.getByRole('button', {name: 'Войти как гость'}));
		expect(await screen.findByText('Не удалось войти')).toBeInTheDocument();

		await user.type(screen.getByLabelText('Ваше имя'), '!');

		await waitFor(() => expect(screen.queryByText('Не удалось войти')).not.toBeInTheDocument());
	});

	it('на время запроса блокирует обе кнопки', async () => {
		let release: () => void = () => {};
		const gate = new Promise<void>((resolve) => {
			release = resolve;
		});
		server.use(
			http.post('*/api/auth/guest', async () => {
				await gate;
				return HttpResponse.json(GUEST);
			}),
		);
		const user = userEvent.setup();
		renderGuestAuth();

		await user.type(screen.getByLabelText('Ваше имя'), 'Аня');
		await user.click(screen.getByRole('button', {name: 'Войти как гость'}));

		expect(await screen.findByRole('button', {name: 'Подождите…'})).toBeDisabled();
		expect(screen.getByRole('button', {name: 'Войти'})).toBeDisabled();
		release();
		await waitFor(() => expect(useAuth.getState().isAuth).toBe(true));
	});

	it('повторный submit при зависшем запросе не отправляет второй POST', async () => {
		let requests = 0;
		let release: () => void = () => {};
		const gate = new Promise<void>((resolve) => {
			release = resolve;
		});
		server.use(
			http.post('*/api/auth/guest', async () => {
				requests++;
				await gate;
				return HttpResponse.json(GUEST);
			}),
		);
		const user = userEvent.setup();
		renderGuestAuth();

		await user.type(screen.getByLabelText('Ваше имя'), 'Аня');
		const submit = screen.getByRole('button', {name: 'Войти как гость'});
		await user.click(submit);

		expect(await screen.findByRole('button', {name: 'Подождите…'})).toBeDisabled();
		await user.click(screen.getByRole('button', {name: 'Подождите…'}));
		fireEvent.submit(screen.getByLabelText('Ваше имя').closest('form') as HTMLFormElement);

		expect(requests).toBe(1);

		release();
		await waitFor(() => expect(useAuth.getState().isAuth).toBe(true));
	});

	it('кнопка «Войти» сохраняет адрес доски и ведёт на логин', async () => {
		const user = userEvent.setup();
		renderGuestAuth();

		await user.click(screen.getByRole('button', {name: 'Войти'}));

		expect(sessionStorage.getItem('returnUrl')).toBe('/?id=b1');
		expect(await screen.findByText('страница логина')).toBeInTheDocument();
		expect(window.location.pathname).toBe('/login');
	});
});
