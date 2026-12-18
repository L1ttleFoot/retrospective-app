import {cleanup, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

import {useTheme} from '@/store/useTheme';
import {render} from '@/utils/testUtils';

import {AccountMenu} from './AccountMenu';

type AccountMenuProps = {
	name: string;
	isAdmin: boolean;
	isGuest?: boolean;
	compact?: boolean;
	onProfile: () => void;
	onAdmin: () => void;
	onLogout: () => void;
};

const renderMenu = (props: Partial<AccountMenuProps> = {}) => {
	const handlers = {onProfile: vi.fn(), onAdmin: vi.fn(), onLogout: vi.fn()};

	render(<AccountMenu name="Иван" isAdmin={false} {...handlers} {...props} />);

	return handlers;
};

describe('AccountMenu', () => {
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

	it('показывает имя и открывает меню', async () => {
		const user = userEvent.setup();
		renderMenu();

		await user.click(screen.getByRole('button', {name: 'Меню пользователя: Иван'}));

		expect(screen.getByLabelText('Меню пользователя')).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Профиль'})).toBeInTheDocument();
	});

	it('вызывает onProfile и закрывает меню', async () => {
		const user = userEvent.setup();
		const handlers = renderMenu();

		await user.click(screen.getByRole('button', {name: 'Меню пользователя: Иван'}));
		await user.click(screen.getByRole('button', {name: 'Профиль'}));

		expect(handlers.onProfile).toHaveBeenCalledTimes(1);
		expect(screen.queryByLabelText('Меню пользователя')).not.toBeInTheDocument();
	});

	it('не показывает админские пункты обычному пользователю', async () => {
		const user = userEvent.setup();
		renderMenu({isAdmin: false});

		await user.click(screen.getByRole('button', {name: 'Меню пользователя: Иван'}));

		expect(screen.queryByRole('button', {name: 'Админ-панель'})).not.toBeInTheDocument();
	});

	it('показывает админские пункты админу', async () => {
		const user = userEvent.setup();
		const handlers = renderMenu({isAdmin: true});

		await user.click(screen.getByRole('button', {name: 'Меню пользователя: Иван'}));

		expect(screen.getByRole('button', {name: 'Админ-панель'})).toBeInTheDocument();
		await user.click(screen.getByRole('button', {name: 'Админ-панель'}));
		expect(handlers.onAdmin).toHaveBeenCalledTimes(1);
	});

	it('закрывается по клику мимо', async () => {
		const user = userEvent.setup();
		renderMenu();

		await user.click(screen.getByRole('button', {name: 'Меню пользователя: Иван'}));
		await user.click(document.getElementById('modal-root')?.firstElementChild as HTMLElement);

		expect(screen.queryByLabelText('Меню пользователя')).not.toBeInTheDocument();
	});

	it('переключает тему и не закрывает меню', async () => {
		const user = userEvent.setup();
		renderMenu();

		await user.click(screen.getByRole('button', {name: 'Меню пользователя: Иван'}));
		await user.click(screen.getByRole('button', {name: 'Тёмная тема'}));

		expect(useTheme.getState().currentTheme).toBe('dark');
		expect(screen.getByLabelText('Меню пользователя')).toBeInTheDocument();
	});

	it('при открытии фокус уходит на первый пункт', async () => {
		const user = userEvent.setup();
		renderMenu();

		await user.click(screen.getByRole('button', {name: 'Меню пользователя: Иван'}));

		expect(screen.getByRole('button', {name: 'Профиль'})).toHaveFocus();
	});

	it('Escape закрывает меню и возвращает фокус на чип', async () => {
		const user = userEvent.setup();
		renderMenu();
		const chip = screen.getByRole('button', {name: 'Меню пользователя: Иван'});

		await user.click(chip);
		await user.keyboard('{Escape}');

		expect(screen.queryByLabelText('Меню пользователя')).not.toBeInTheDocument();
		expect(chip).toHaveFocus();
	});

	it('гостю не показывает «Профиль», фокус на переключателе темы, Escape закрывает', async () => {
		const user = userEvent.setup();
		renderMenu({isGuest: true});

		await user.click(screen.getByRole('button', {name: 'Меню пользователя: Иван'}));

		expect(screen.queryByRole('button', {name: 'Профиль'})).not.toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Тёмная тема'})).toHaveFocus();

		await user.keyboard('{Escape}');
		expect(screen.queryByLabelText('Меню пользователя')).not.toBeInTheDocument();
	});

	it('в compact-режиме показывает только аватар-кнопку и открывает меню', async () => {
		const user = userEvent.setup();
		renderMenu({compact: true});

		const trigger = screen.getByRole('button', {name: 'Меню пользователя: Иван'});
		expect(trigger).not.toHaveTextContent('Иван');
		expect(trigger.querySelector('svg')).toBeNull();

		await user.click(trigger);

		expect(screen.getByLabelText('Меню пользователя')).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Профиль'})).toBeInTheDocument();
	});
});
