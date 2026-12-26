import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HttpResponse, http} from 'msw';
import {Route, Routes} from 'react-router-dom';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';
import {render} from '@/utils/testUtils';

import {AdminPage} from './AdminPage';

const renderAdmin = () =>
	render(
		<Routes>
			<Route path="/admin" element={<AdminPage />} />
			<Route path="/" element={<div>главная страница</div>} />
		</Routes>,
	);

describe('AdminPage', () => {
	beforeEach(() => {
		window.history.replaceState(null, '', '/admin');
		server.use(
			http.get('*/api/admin/users', () => HttpResponse.json({users: []})),
			http.get('*/api/admin/roles', () => HttpResponse.json({roles: []})),
			http.get('*/api/admin/reactions', () => HttpResponse.json({reactions: []})),
		);
	});

	afterEach(() => {
		window.history.replaceState(null, '', '/');
	});

	it('показывает ссылку «К доскам» и кнопку настроек', () => {
		renderAdmin();

		expect(screen.getByRole('link', {name: 'К доскам'})).toBeInTheDocument();
		expect(screen.getByRole('heading', {name: 'Админ-панель'})).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Настройки темы'})).toBeInTheDocument();
	});

	it('клик по «К доскам» возвращает на главную', async () => {
		const user = userEvent.setup();
		renderAdmin();

		await user.click(screen.getByRole('link', {name: 'К доскам'}));

		expect(await screen.findByText('главная страница')).toBeInTheDocument();
		expect(window.location.pathname).toBe('/');
	});
});
