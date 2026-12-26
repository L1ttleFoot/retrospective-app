import {screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HttpResponse, delay, http} from 'msw';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';
import {useAuth} from '@/store/useAuth';
import {useToast} from '@/store/useToasts';
import {cleanup, render} from '@/utils/testUtils';

import {AdminDashboard} from './AdminDashboard';

const users = [
	{id: 'u1', username: 'ivan', displayName: 'Иван Петров', isGuest: false, roles: ['USER']},
	{id: 'u2', username: '', displayName: 'Аня', isGuest: true, roles: []},
];

const roles = [
	{id: 1, role: 'ADMIN', usersCount: 1},
	{id: 2, role: 'USER', usersCount: 1},
];

const reactions = [{id: 1, name: 'fire', char: '🔥', usageCount: 0}];

describe('AdminDashboard', () => {
	beforeEach(() => {
		useToast.setState({toasts: []});
		useAuth.setState({userData: undefined, isAuth: false});
		server.use(
			http.get('*/api/admin/users', () => HttpResponse.json({users})),
			http.get('*/api/admin/roles', () => HttpResponse.json({roles})),
			http.get('*/api/admin/reactions', () => HttpResponse.json({reactions})),
		);
	});

	afterEach(() => {
		cleanup();
		useToast.setState({toasts: []});
	});

	it('рендерит сайдбар с разделами и счётчиками, по умолчанию активны «Пользователи»', async () => {
		render(<AdminDashboard />);

		const nav = screen.getByRole('navigation', {name: 'Разделы админ-панели'});
		const usersButton = within(nav).getByRole('button', {name: /Пользователи/});
		const rolesButton = within(nav).getByRole('button', {name: /Роли/});
		const reactionsButton = within(nav).getByRole('button', {name: /Реакции/});

		expect(usersButton).toHaveAttribute('aria-current', 'page');
		expect(rolesButton).not.toHaveAttribute('aria-current');
		expect(reactionsButton).not.toHaveAttribute('aria-current');

		await waitFor(() => {
			expect(within(nav).getByRole('button', {name: /Пользователи/})).toHaveTextContent('2');
			expect(within(nav).getByRole('button', {name: /Роли/})).toHaveTextContent('2');
			expect(within(nav).getByRole('button', {name: /Реакции/})).toHaveTextContent('1');
		});

		expect(screen.getByRole('heading', {name: 'Пользователи'})).toBeInTheDocument();
		expect(screen.getByText('Иван Петров')).toBeInTheDocument();
	});

	it('переключает разделы по клику и показывает раздел ролей', async () => {
		const user = userEvent.setup();
		render(<AdminDashboard />);

		const nav = screen.getByRole('navigation', {name: 'Разделы админ-панели'});
		await screen.findByText('Иван Петров');

		await user.click(within(nav).getByRole('button', {name: /Роли/}));
		expect(within(nav).getByRole('button', {name: /Роли/})).toHaveAttribute('aria-current', 'page');
		expect(within(nav).getByRole('button', {name: /Пользователи/})).not.toHaveAttribute(
			'aria-current',
		);
		expect(screen.getByRole('heading', {name: 'Роли'})).toBeInTheDocument();
		expect(screen.getByText('ADMIN')).toBeInTheDocument();

		await user.click(within(nav).getByRole('button', {name: /Реакции/}));
		expect(within(nav).getByRole('button', {name: /Реакции/})).toHaveAttribute(
			'aria-current',
			'page',
		);
		expect(within(nav).getByRole('button', {name: /Роли/})).not.toHaveAttribute('aria-current');
		expect(screen.queryByRole('heading', {name: 'Роли'})).not.toBeInTheDocument();
		expect(screen.getByRole('heading', {name: 'Реакции'})).toBeInTheDocument();
		expect(screen.getByText('fire')).toBeInTheDocument();
		expect(screen.getByText('🔥')).toBeInTheDocument();

		await user.click(within(nav).getByRole('button', {name: /Пользователи/}));
		expect(within(nav).getByRole('button', {name: /Пользователи/})).toHaveAttribute(
			'aria-current',
			'page',
		);
		expect(await screen.findByText('Иван Петров')).toBeInTheDocument();
	});

	it('при ошибке загрузки пользователей показывает ErrorState и повторяет запрос', async () => {
		let calls = 0;
		server.use(
			http.get('*/api/admin/users', () => {
				calls += 1;
				if (calls === 1) {
					return HttpResponse.json({message: 'boom'}, {status: 500});
				}
				return HttpResponse.json({users});
			}),
		);
		const user = userEvent.setup();
		render(<AdminDashboard />);

		expect(
			await screen.findByText('Ошибка на стороне сервера. Попробуйте позже'),
		).toBeInTheDocument();

		await user.click(screen.getByRole('button', {name: 'Повторить'}));

		await waitFor(() => expect(calls).toBe(2));
		expect(await screen.findByText('Иван Петров')).toBeInTheDocument();
	});

	it('пока пользователи загружаются, показывает LoadingSpiner', async () => {
		server.use(
			http.get('*/api/admin/users', async () => {
				await delay(50);
				return HttpResponse.json({users});
			}),
		);
		render(<AdminDashboard />);

		expect(screen.getByRole('status')).toHaveTextContent('Загружаем…');
		expect(await screen.findByText('Иван Петров')).toBeInTheDocument();
	});
});
