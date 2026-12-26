import userEvent from '@testing-library/user-event';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

import {cleanup, fireEvent, render, screen} from '@/utils/testUtils';

import {ConfirmDialog} from './ConfirmDialog';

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

describe('ConfirmDialog', () => {
	it('рендерит заголовок, текст, кнопки и aria-modal', () => {
		render(
			<ConfirmDialog
				title="Удалить роль?"
				message="Роль будет удалена без возможности восстановления"
				onConfirm={() => {}}
				onCancel={() => {}}
			/>,
		);

		const dialog = screen.getByRole('dialog', {name: 'Удалить роль?'});
		expect(dialog).toHaveAttribute('aria-modal', 'true');
		expect(
			screen.getByText('Роль будет удалена без возможности восстановления'),
		).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Отмена'})).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Удалить'})).toBeInTheDocument();
	});

	it('показывает кастомную подпись подтверждения', () => {
		render(
			<ConfirmDialog
				title="Удалить?"
				message="Точно?"
				confirmLabel="Удалить роль"
				onConfirm={() => {}}
				onCancel={() => {}}
			/>,
		);

		expect(screen.getByRole('button', {name: 'Удалить роль'})).toBeInTheDocument();
	});

	it('вызывает onCancel и onConfirm по кнопкам', async () => {
		const user = userEvent.setup();
		const onCancel = vi.fn();
		const onConfirm = vi.fn();
		render(
			<ConfirmDialog title="Удалить?" message="Точно?" onConfirm={onConfirm} onCancel={onCancel} />,
		);

		await user.click(screen.getByRole('button', {name: 'Отмена'}));
		expect(onCancel).toHaveBeenCalledTimes(1);

		await user.click(screen.getByRole('button', {name: 'Удалить'}));
		expect(onConfirm).toHaveBeenCalledTimes(1);
	});

	it('при isPending кнопка подтверждения disabled', () => {
		render(
			<ConfirmDialog
				title="Удалить?"
				message="Точно?"
				isPending
				onConfirm={() => {}}
				onCancel={() => {}}
			/>,
		);

		expect(screen.getByRole('button', {name: 'Удалить'})).toBeDisabled();
	});

	it('при isPending не закрывается по Escape, фону и «Отмене» и блокирует обе кнопки', async () => {
		const user = userEvent.setup();
		const onCancel = vi.fn();
		const onConfirm = vi.fn();
		render(
			<ConfirmDialog
				title="Удалить?"
				message="Точно?"
				isPending
				onConfirm={onConfirm}
				onCancel={onCancel}
			/>,
		);

		const overlay = modalRoot.firstElementChild as HTMLElement;
		expect(getComputedStyle(overlay).position).toBe('fixed');

		fireEvent.keyDown(document, {key: 'Escape'});
		await user.click(overlay.firstElementChild as HTMLElement);
		const cancelButton = screen.getByRole('button', {name: 'Отмена'});
		expect(cancelButton).toBeDisabled();
		await user.click(cancelButton);

		expect(onCancel).not.toHaveBeenCalled();
		expect(onConfirm).not.toHaveBeenCalled();
	});

	it('закрывается по фону, вызывая onCancel', async () => {
		const user = userEvent.setup();
		const onCancel = vi.fn();
		render(
			<ConfirmDialog title="Удалить?" message="Точно?" onConfirm={() => {}} onCancel={onCancel} />,
		);

		const overlay = modalRoot.firstElementChild as HTMLElement;
		await user.click(overlay.firstElementChild as HTMLElement);

		expect(onCancel).toHaveBeenCalledTimes(1);
	});

	it('закрывается по Escape, вызывая onCancel', () => {
		const onCancel = vi.fn();
		render(
			<ConfirmDialog title="Удалить?" message="Точно?" onConfirm={() => {}} onCancel={onCancel} />,
		);

		fireEvent.keyDown(document, {key: 'Escape'});

		expect(onCancel).toHaveBeenCalledTimes(1);
	});

	it('при открытии ставит фокус на «Отмена»', () => {
		render(
			<ConfirmDialog title="Удалить?" message="Точно?" onConfirm={() => {}} onCancel={() => {}} />,
		);

		expect(screen.getByRole('button', {name: 'Отмена'})).toHaveFocus();
	});
});
