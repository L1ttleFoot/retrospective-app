import userEvent from '@testing-library/user-event';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

import {cleanup, fireEvent, render, screen, waitFor} from '@/utils/testUtils';

import {Drawer} from './Drawer';

let modalRoot: HTMLDivElement;

beforeEach(() => {
	document.getElementById('modal-root')?.remove();
	modalRoot = document.createElement('div');
	modalRoot.id = 'modal-root';
	document.body.append(modalRoot);
});

afterEach(() => {
	cleanup();
	modalRoot.remove();
});

describe('Drawer', () => {
	it('рендерит dialog с aria-modal и доступным именем по заголовку', () => {
		render(
			<Drawer title="Новая роль" onClose={() => {}}>
				<input aria-label="Название" />
			</Drawer>,
		);

		const dialog = screen.getByRole('dialog', {name: 'Новая роль'});
		expect(dialog).toHaveAttribute('aria-modal', 'true');
		expect(screen.getByRole('heading', {name: 'Новая роль'})).toBeInTheDocument();
	});

	it('ставит фокус в первое поле и возвращает его на кнопку-источник после unmount', async () => {
		const trigger = document.createElement('button');
		trigger.textContent = 'Открыть';
		document.body.append(trigger);
		trigger.focus();

		const {unmount} = render(
			<Drawer title="Новая роль" onClose={() => {}}>
				<input aria-label="Название" />
				<button type="button">Сохранить</button>
			</Drawer>,
		);

		await waitFor(() => expect(screen.getByLabelText('Название')).toHaveFocus());

		unmount();

		expect(trigger).toHaveFocus();
		trigger.remove();
	});

	it('закрывается по Escape', () => {
		const onClose = vi.fn();
		render(
			<Drawer title="Новая роль" onClose={onClose}>
				<input aria-label="Название" />
			</Drawer>,
		);

		fireEvent.keyDown(screen.getByLabelText('Название'), {key: 'Escape'});

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('закрывается по клику на фон, но не по клику внутри шторки', async () => {
		const user = userEvent.setup();
		const onClose = vi.fn();
		render(
			<Drawer title="Новая роль" onClose={onClose}>
				<input aria-label="Название" />
			</Drawer>,
		);

		await user.click(screen.getByLabelText('Название'));
		expect(onClose).not.toHaveBeenCalled();

		const overlay = modalRoot.firstElementChild as HTMLElement;
		expect(getComputedStyle(overlay).position).toBe('fixed');
		await user.click(overlay.firstElementChild as HTMLElement);
		expect(onClose).toHaveBeenCalledTimes(1);
	});
});
