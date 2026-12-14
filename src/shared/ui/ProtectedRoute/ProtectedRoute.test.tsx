import {cleanup, screen} from '@testing-library/react';
import {Route, Routes} from 'react-router-dom';
import {afterEach, describe, expect, it} from 'vitest';

import {ROUTES} from '@/consts/routes';
import {useAuth} from '@/store/useAuth';
import {render} from '@/utils/testUtils';

import {ProtectedRoute} from './ProtectedRoute';

const renderWithRoutes = (allowedRoles?: string[]) =>
	render(
		<Routes>
			<Route
				path="/"
				element={<ProtectedRoute element={<div>secret</div>} allowedRoles={allowedRoles} />}
			/>
			<Route path="/login" element={<div>login page</div>} />
			<Route path={ROUTES.FORBIDDEN} element={<div>forbidden page</div>} />
		</Routes>,
	);

const setUser = (roleValue: string) =>
	useAuth.setState({
		userData: {
			id: '1',
			username: 'test',
			displayName: '',
			token: 't',
			isGuest: false,
			roles: [roleValue],
		},
	});

describe('ProtectedRoute', () => {
	afterEach(() => {
		cleanup();
		useAuth.setState({userData: undefined});
		window.history.replaceState(null, '', '/');
	});

	it('гость без списка ролей уходит на страницу входа', () => {
		renderWithRoutes();

		expect(screen.getByText('login page')).toBeInTheDocument();
	});

	it('авторизованный без списка ролей видит контент', () => {
		setUser('user');
		renderWithRoutes();

		expect(screen.getByText('secret')).toBeInTheDocument();
	});

	it('авторизованный с нужной ролью видит контент', () => {
		setUser('admin');
		renderWithRoutes(['admin']);

		expect(screen.getByText('secret')).toBeInTheDocument();
	});

	it('авторизованный без нужной роли видит страницу 403', () => {
		setUser('user');
		renderWithRoutes(['admin']);

		expect(screen.getByText('forbidden page')).toBeInTheDocument();
	});
});
