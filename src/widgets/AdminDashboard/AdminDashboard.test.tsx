import {screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HttpResponse, delay, http} from 'msw';
import {Navigate, Route, Routes} from 'react-router-dom';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import {ROUTES} from '@/consts/routes';
import {server} from '@/src/mocks/node';
import {useAuth} from '@/store/useAuth';
import {useToast} from '@/store/useToasts';
import {cleanup, render} from '@/utils/testUtils';

import {AdminDashboard, ReactionsRoute, RolesRoute, UsersRoute} from './AdminDashboard';

const users = [
	{id: 'u1', username: 'ivan', displayName: 'Иван Петров', isGuest: false, roles: ['USER']},
	{id: 'u2', username: '', displayName: 'Аня', isGuest: true, roles: []},
];

const roles = [
	{id: 1, role: 'ADMIN', usersCount: 1},
	{id: 2, role: 'USER', usersCount: 1},
];

const reactions = [{id: 1, name: 'fire', char: '🔥', usageCount: 0}];

const renderDashboard = (path: string = ROUTES.ADMIN) => {
	window.history.replaceState(null, '', path);

	return render(
		<Routes>
			<Route path={ROUTES.ADMIN} element={<AdminDashboard />}>
				<Route index element={<Navigate to={ROUTES.ADMIN_USERS} replace />} />
				<Route path={ROUTES.ADMIN_USERS} element={<UsersRoute />} />
				<Route path={ROUTES.ADMIN_ROLES} element={<RolesRoute />} />
				<Route path={ROUTES.ADMIN_REACTIONS} element={<ReactionsRoute />} />
				<Route path="*" element={<Navigate to={ROUTES.ADMIN_USERS} replace />} />
			</Route>
		</Routes>,
	);
};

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
		window.history.replaceState(null, '', '/');
	});

	it('редиректит /admin на /admin/users и показывает сайдбар со счётчиками', async () => {
		renderDashboard(ROUTES.ADMIN);

		const nav = screen.getByRole('navigation', {name: 'Разделы админ-панели'});
		const usersLink = within(nav).getByRole('link', {name: /Пользователи/});
		const rolesLink = within(nav).getByRole('link', {name: /Роли/});
		const reactionsLink = within(nav).getByRole('link', {name: /Реакции/});

		await waitFor(() => expect(window.location.pathname).toBe(ROUTES.ADMIN_USERS));
		expect(usersLink).toHaveAttribute('aria-current', 'page');
		expect(rolesLink).not.toHaveAttribute('aria-current');
		expect(reactionsLink).not.toHaveAttribute('aria-current');

		await waitFor(() => {
			expect(within(nav).getByRole('link', {name: /Пользователи/})).toHaveTextContent('2');
			expect(within(nav).getByRole('link', {name: /Роли/})).toHaveTextContent('2');
			expect(within(nav).getByRole('link', {name: /Реакции/})).toHaveTextContent('1');
		});

		expect(screen.getByRole('heading', {name: 'Пользователи'})).toBeInTheDocument();
		expect(screen.getByText('Иван Петров')).toBeInTheDocument();
	});

	it('редиректит неизвестный подпуть /admin на /admin/users', async () => {
		renderDashboard('/admin/unknown');

		await waitFor(() => expect(window.location.pathname).toBe(ROUTES.ADMIN_USERS));
		expect(await screen.findByRole('heading', {name: 'Пользователи'})).toBeInTheDocument();
	});

	it('переключает разделы по клику и обновляет URL', async () => {
		const user = userEvent.setup();
		renderDashboard(ROUTES.ADMIN_USERS);

		const nav = screen.getByRole('navigation', {name: 'Разделы админ-панели'});
		await screen.findByText('Иван Петров');

		await user.click(within(nav).getByRole('link', {name: /Роли/}));
		expect(window.location.pathname).toBe(ROUTES.ADMIN_ROLES);
		expect(within(nav).getByRole('link', {name: /Роли/})).toHaveAttribute('aria-current', 'page');
		expect(within(nav).getByRole('link', {name: /Пользователи/})).not.toHaveAttribute(
			'aria-current',
		);
		expect(screen.getByRole('heading', {name: 'Роли'})).toBeInTheDocument();
		expect(screen.getByText('ADMIN')).toBeInTheDocument();

		await user.click(within(nav).getByRole('link', {name: /Реакции/}));
		expect(window.location.pathname).toBe(ROUTES.ADMIN_REACTIONS);
		expect(within(nav).getByRole('link', {name: /Реакции/})).toHaveAttribute(
			'aria-current',
			'page',
		);
		expect(within(nav).getByRole('link', {name: /Роли/})).not.toHaveAttribute('aria-current');
		expect(screen.queryByRole('heading', {name: 'Роли'})).not.toBeInTheDocument();
		expect(screen.getByRole('heading', {name: 'Реакции'})).toBeInTheDocument();
		expect(screen.getByText('fire')).toBeInTheDocument();
		expect(screen.getByText('🔥')).toBeInTheDocument();

		await user.click(within(nav).getByRole('link', {name: /Пользователи/}));
		expect(window.location.pathname).toBe(ROUTES.ADMIN_USERS);
		expect(within(nav).getByRole('link', {name: /Пользователи/})).toHaveAttribute(
			'aria-current',
			'page',
		);
		expect(await screen.findByText('Иван Петров')).toBeInTheDocument();
	});

	it('открывает раздел по прямому адресу', async () => {
		renderDashboard(ROUTES.ADMIN_REACTIONS);

		const nav = screen.getByRole('navigation', {name: 'Разделы админ-панели'});
		expect(within(nav).getByRole('link', {name: /Реакции/})).toHaveAttribute(
			'aria-current',
			'page',
		);
		expect(within(nav).getByRole('link', {name: /Пользователи/})).not.toHaveAttribute(
			'aria-current',
		);
		expect(screen.getByRole('heading', {name: 'Реакции'})).toBeInTheDocument();
		expect(await screen.findByText('fire')).toBeInTheDocument();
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
		renderDashboard();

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
		renderDashboard();

		expect(screen.getByRole('status')).toHaveTextContent('Загружаем…');
		expect(await screen.findByText('Иван Петров')).toBeInTheDocument();
	});
});
