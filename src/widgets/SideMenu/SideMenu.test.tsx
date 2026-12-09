import {screen, waitForElementToBeRemoved} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MotionConfig} from 'motion/react';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import {useAuth} from '@/store/useAuth';
import {useSideMenu} from '@/store/useSideMenu';
import {render} from '@/utils/testUtils';

import {SideMenu} from './SideMenu';

beforeEach(() => {
	localStorage.clear();
	useSideMenu.setState({collapsed: false});
});

afterEach(() => {
	useAuth.setState({isAuth: false});
});

describe('SideMenu', () => {
	it('по умолчанию свёрнута', () => {
		useSideMenu.setState({collapsed: true});
		useAuth.setState({isAuth: true});

		render(<SideMenu />);

		expect(screen.getByRole('button', {name: 'Развернуть панель'})).toBeInTheDocument();
		expect(screen.queryByPlaceholderText('Название доски')).not.toBeInTheDocument();
	});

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

	it('при reducedMotion="always" панель всё равно сворачивается', async () => {
		const user = userEvent.setup();

		useAuth.setState({isAuth: true});
		render(
			<MotionConfig reducedMotion="always">
				<SideMenu />
			</MotionConfig>,
		);

		await user.click(screen.getByRole('button', {name: 'Свернуть панель'}));

		await waitForElementToBeRemoved(() => screen.queryByPlaceholderText('Название доски'));
		expect(screen.getByRole('button', {name: 'Новая доска'})).toBeInTheDocument();
	});
});
