import {cleanup, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Route, Routes} from 'react-router-dom';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import {useAuth} from '@/store/useAuth';
import {render} from '@/utils/testUtils';

import {AppBar} from './AppBar';

const USER = {
	id: '1',
	username: 'ivan',
	displayName: 'Иван Петров',
	token: 'token-123',
	roles: [],
	isGuest: false,
};

const renderAppBar = () =>
	render(
		<Routes>
			<Route path="/" element={<AppBar />} />
			<Route path="/profile" element={<div>страница профиля</div>} />
			<Route path="/login" element={<div>страница логина</div>} />
		</Routes>,
	);

describe('AppBar', () => {
	beforeEach(() => {
		window.history.replaceState(null, '', '/');
		useAuth.setState({userData: USER, isAuth: true});

		const modalRoot = document.createElement('div');
		modalRoot.id = 'modal-root';
		document.body.appendChild(modalRoot);
	});

	afterEach(() => {
		cleanup();
		useAuth.setState({userData: undefined, isAuth: false});
		window.history.replaceState(null, '', '/');
		sessionStorage.clear();
		document.getElementById('modal-root')?.remove();
	});

	it('показывает отображаемое имя в меню аккаунта', () => {
		renderAppBar();

		expect(screen.getByRole('button', {name: 'Меню пользователя: Иван Петров'})).toHaveTextContent(
			'Иван Петров',
		);
	});

	it('показывает логин, если отображаемое имя пустое', () => {
		useAuth.setState({userData: {...USER, displayName: ''}, isAuth: true});

		renderAppBar();

		expect(screen.getByRole('button', {name: 'Меню пользователя: ivan'})).toHaveTextContent('ivan');
	});

	it('пункт «Профиль» ведёт на страницу профиля', async () => {
		const user = userEvent.setup();
		renderAppBar();

		await user.click(screen.getByRole('button', {name: 'Меню пользователя: Иван Петров'}));
		await user.click(screen.getByRole('button', {name: 'Профиль'}));

		expect(await screen.findByText('страница профиля')).toBeInTheDocument();
		expect(window.location.pathname).toBe('/profile');
	});

	it('гостю показывает кнопку «Войти»', () => {
		useAuth.setState({userData: undefined, isAuth: false});

		renderAppBar();

		expect(screen.getByRole('button', {name: 'Войти'})).toBeInTheDocument();
	});

	it('гость: кнопка «Войти» сохраняет текущий адрес и ведёт на логин', async () => {
		useAuth.setState({userData: undefined, isAuth: false});
		window.history.replaceState(null, '', '/?id=b1');
		const user = userEvent.setup();

		renderAppBar();
		await user.click(screen.getByRole('button', {name: 'Войти'}));

		expect(sessionStorage.getItem('returnUrl')).toBe('/?id=b1');
		expect(await screen.findByText('страница логина')).toBeInTheDocument();
	});

	it('гостю показывает настройки темы', () => {
		useAuth.setState({userData: undefined, isAuth: false});

		renderAppBar();

		expect(screen.getByRole('button', {name: 'settings'})).toBeInTheDocument();
	});
});
