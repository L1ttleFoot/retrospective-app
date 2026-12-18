import {Route, Routes} from 'react-router-dom';
import {afterEach, describe, expect, it} from 'vitest';

import {render, screen} from '@/utils/testUtils';

import {MainLayout} from './MainLayout';

const renderLayout = () =>
	render(
		<Routes>
			<Route path="/" element={<MainLayout />}>
				<Route index element={<div>страница доски</div>} />
			</Route>
		</Routes>,
	);

afterEach(() => {
	window.history.replaceState(null, '', '/');
});

describe('MainLayout', () => {
	it('рендерит содержимое Outlet на /', () => {
		window.history.replaceState(null, '', '/');

		renderLayout();

		expect(screen.getByText('страница доски')).toBeInTheDocument();
	});

	it('рендерит содержимое Outlet на /?id=b1', () => {
		window.history.replaceState(null, '', '/?id=b1');

		renderLayout();

		expect(screen.getByText('страница доски')).toBeInTheDocument();
	});
});
