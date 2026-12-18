import {screen, waitFor, waitForElementToBeRemoved} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MotionConfig} from 'motion/react';
import {HttpResponse, http} from 'msw';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';
import {useAuth} from '@/store/useAuth';
import {useSideMenu} from '@/store/useSideMenu';
import {render} from '@/utils/testUtils';

import {SideMenu} from './SideMenu';

const USER = {
	id: 'u1',
	username: 'ivan',
	displayName: 'Иван',
	token: 't',
	roles: [],
	isGuest: false,
};

beforeEach(() => {
	localStorage.clear();
	useSideMenu.setState({collapsed: false});
	useAuth.setState({isAuth: true, userData: USER});

	const modalRoot = document.createElement('div');
	modalRoot.id = 'modal-root';
	document.body.appendChild(modalRoot);
});

afterEach(() => {
	useAuth.setState({isAuth: false, userData: undefined});
	window.history.replaceState(null, '', '/');
	document.getElementById('modal-root')?.remove();
});

describe('SideMenu', () => {
	it('по умолчанию свёрнута', () => {
		useSideMenu.setState({collapsed: true});

		render(<SideMenu />);

		expect(screen.getByRole('button', {name: 'Развернуть панель'})).toBeInTheDocument();
		expect(screen.queryByPlaceholderText('Название доски')).not.toBeInTheDocument();
	});

	it('не рендерит пустую панель для гостя', () => {
		useAuth.setState({isAuth: false, userData: undefined});
		const {container} = render(<SideMenu />);

		expect(container).toBeEmptyDOMElement();
	});

	it('не рендерит панель авторизованному гостю', () => {
		useAuth.setState({
			isAuth: true,
			userData: {id: 'g1', username: '', displayName: 'Аня', token: 't', roles: [], isGuest: true},
		});

		const {container} = render(<SideMenu />);

		expect(container).toBeEmptyDOMElement();
	});

	it('шеврон сворачивает панель, «Новая доска» разворачивает с фокусом в поле', async () => {
		const user = userEvent.setup();

		render(<SideMenu />);

		await user.click(screen.getByRole('button', {name: 'Свернуть панель'}));

		await waitForElementToBeRemoved(() => screen.queryByPlaceholderText('Название доски'));

		await user.click(screen.getByRole('button', {name: 'Новая доска'}));

		expect(screen.getByPlaceholderText('Название доски')).toHaveFocus();
	});

	it('шеврон разворачивает панель без фокуса в поле', async () => {
		const user = userEvent.setup();

		render(<SideMenu />);

		await user.click(screen.getByRole('button', {name: 'Свернуть панель'}));
		await user.click(screen.getByRole('button', {name: 'Развернуть панель'}));

		expect(screen.getByPlaceholderText('Название доски')).not.toHaveFocus();
	});

	it('при reducedMotion="always" панель всё равно сворачивается', async () => {
		const user = userEvent.setup();

		render(
			<MotionConfig reducedMotion="always">
				<SideMenu />
			</MotionConfig>,
		);

		await user.click(screen.getByRole('button', {name: 'Свернуть панель'}));

		await waitForElementToBeRemoved(() => screen.queryByPlaceholderText('Название доски'));
		expect(screen.getByRole('button', {name: 'Новая доска'})).toBeInTheDocument();
	});

	it('в развёрнутой панели показывает чип с отображаемым именем', () => {
		render(<SideMenu />);

		const chip = screen.getByRole('button', {name: 'Меню пользователя: Иван'});
		expect(chip).toHaveTextContent('Иван');
	});

	it('если displayName пуст, показывает username', () => {
		useAuth.setState({isAuth: true, userData: {...USER, displayName: ''}});

		render(<SideMenu />);

		expect(screen.getByRole('button', {name: 'Меню пользователя: ivan'})).toHaveTextContent('ivan');
	});

	it('в свёрнутой панели показывает компактный триггер без имени', () => {
		useSideMenu.setState({collapsed: true});

		render(<SideMenu />);

		const trigger = screen.getByRole('button', {name: 'Меню пользователя: Иван'});
		expect(trigger).not.toHaveTextContent('Иван');
		expect(screen.getByRole('button', {name: 'Развернуть панель'})).toBeInTheDocument();
	});

	it('пункт «Профиль» ведёт на /profile', async () => {
		const user = userEvent.setup();
		render(<SideMenu />);

		await user.click(screen.getByRole('button', {name: 'Меню пользователя: Иван'}));
		await user.click(screen.getByRole('button', {name: 'Профиль'}));

		expect(window.location.pathname).toBe('/profile');
	});

	it('пункт «Выйти» вызывает logout и ведёт на главную', async () => {
		let logoutCalls = 0;
		server.use(
			http.get('*/api/auth/logout', () => {
				logoutCalls++;
				return new HttpResponse(null, {status: 204});
			}),
		);
		window.history.replaceState(null, '', '/profile');
		const user = userEvent.setup();
		render(<SideMenu />);

		await user.click(screen.getByRole('button', {name: 'Меню пользователя: Иван'}));
		await user.click(screen.getByRole('button', {name: 'Выйти'}));

		await waitFor(() => expect(useAuth.getState().isAuth).toBe(false));
		expect(logoutCalls).toBe(1);
		expect(window.location.pathname).toBe('/');
	});
});
