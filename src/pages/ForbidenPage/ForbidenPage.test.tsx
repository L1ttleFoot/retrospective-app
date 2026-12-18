import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Route, Routes} from 'react-router-dom';
import {afterEach, describe, expect, it} from 'vitest';

import {render} from '@/utils/testUtils';

import {ForbidenPage} from './ForbidenPage';

const renderForbidden = () =>
	render(
		<Routes>
			<Route path="/403" element={<ForbidenPage />} />
			<Route path="/" element={<div>главная страница</div>} />
		</Routes>,
	);

afterEach(() => {
	window.history.replaceState(null, '', '/');
});

describe('ForbidenPage', () => {
	it('показывает заголовок, текст и ссылку на главную', () => {
		window.history.replaceState(null, '', '/403');

		renderForbidden();

		expect(screen.getByRole('heading', {name: '403 - Forbidden'})).toBeInTheDocument();
		expect(screen.getByText('У вас нет доступа к этой странице.')).toBeInTheDocument();
		expect(screen.getByRole('link', {name: 'На основную страницу'})).toBeInTheDocument();
	});

	it('клик по ссылке ведёт на главную', async () => {
		window.history.replaceState(null, '', '/403');
		const user = userEvent.setup();
		renderForbidden();

		await user.click(screen.getByRole('link', {name: 'На основную страницу'}));

		expect(await screen.findByText('главная страница')).toBeInTheDocument();
		expect(window.location.pathname).toBe('/');
	});
});
