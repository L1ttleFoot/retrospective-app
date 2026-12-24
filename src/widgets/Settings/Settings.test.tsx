import {cleanup, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import {useTheme} from '@/store/useTheme';
import {render} from '@/utils/testUtils';

import {Settings} from './Settings';

describe('Settings', () => {
	beforeEach(() => {
		const modalRoot = document.createElement('div');
		modalRoot.id = 'modal-root';
		document.body.appendChild(modalRoot);
		useTheme.setState({currentTheme: 'light'});
	});

	afterEach(() => {
		cleanup();
		document.getElementById('modal-root')?.remove();
	});

	it('открывает поповер по кнопке и ставит фокус на переключатель', async () => {
		const user = userEvent.setup();
		render(<Settings />);

		const trigger = screen.getByRole('button', {name: 'Настройки темы'});
		expect(trigger).toHaveAttribute('aria-controls', 'theme-settings');
		expect(trigger).toHaveAttribute('aria-expanded', 'false');

		await user.click(trigger);

		const group = screen.getByRole('group', {name: 'Настройки темы'});
		expect(group).toHaveAttribute('id', 'theme-settings');
		expect(screen.getByRole('button', {name: 'Тёмная тема'})).toHaveFocus();
		expect(trigger).toHaveAttribute('aria-expanded', 'true');
	});

	it('Escape закрывает поповер и возвращает фокус на кнопку', async () => {
		const user = userEvent.setup();
		render(<Settings />);
		const trigger = screen.getByRole('button', {name: 'Настройки темы'});

		await user.click(trigger);
		await user.keyboard('{Escape}');

		expect(screen.queryByRole('group', {name: 'Настройки темы'})).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
	});

	it('клик по подложке закрывает поповер и возвращает фокус на кнопку', async () => {
		const user = userEvent.setup();
		render(<Settings />);
		const trigger = screen.getByRole('button', {name: 'Настройки темы'});

		await user.click(trigger);
		await user.click(document.getElementById('modal-root')?.firstElementChild as HTMLElement);

		expect(screen.queryByRole('group', {name: 'Настройки темы'})).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
	});
});
