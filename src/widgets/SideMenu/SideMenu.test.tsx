import {screen, waitForElementToBeRemoved} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, it} from 'vitest';

import {useAuth} from '@/store/useAuth';
import {render} from '@/utils/testUtils';

import {SideMenu} from './SideMenu';

afterEach(() => {
	useAuth.setState({isAuth: false});
});

describe('SideMenu', () => {
	it('не рендерит пустую панель для гостя', () => {
		const {container} = render(<SideMenu />);

		expect(container).toBeEmptyDOMElement();
	});

	it('шеврон сворачивает панель, «Новая доска» разворачивает с фокусом в поле', async () => {
		const user = userEvent.setup();

		useAuth.setState({isAuth: true});
		render(<SideMenu />);

		await user.click(screen.getByRole('button', {name: 'Свернуть панель'}));

		await waitForElementToBeRemoved(() => screen.queryByPlaceholderText('Название доски'));

		await user.click(screen.getByRole('button', {name: 'Новая доска'}));

		expect(screen.getByPlaceholderText('Название доски')).toHaveFocus();
	});

	it('шеврон разворачивает панель без фокуса в поле', async () => {
		const user = userEvent.setup();

		useAuth.setState({isAuth: true});
		render(<SideMenu />);

		await user.click(screen.getByRole('button', {name: 'Свернуть панель'}));
		await user.click(screen.getByRole('button', {name: 'Развернуть панель'}));

		expect(screen.getByPlaceholderText('Название доски')).not.toHaveFocus();
	});

	it('при prefers-reduced-motion панель всё равно сворачивается', async () => {
		const user = userEvent.setup();
		const originalMatchMedia = window.matchMedia;

		window.matchMedia = ((query: string) => ({
			matches: query.includes('prefers-reduced-motion'),
			media: query,
			onchange: null,
			addEventListener: () => {},
			removeEventListener: () => {},
			addListener: () => {},
			removeListener: () => {},
			dispatchEvent: () => false,
		})) as typeof window.matchMedia;

		try {
			useAuth.setState({isAuth: true});
			render(<SideMenu />);

			await user.click(screen.getByRole('button', {name: 'Свернуть панель'}));

			await waitForElementToBeRemoved(() => screen.queryByPlaceholderText('Название доски'));
			expect(screen.getByRole('button', {name: 'Новая доска'})).toBeInTheDocument();
		} finally {
			window.matchMedia = originalMatchMedia;
		}
	});
});
