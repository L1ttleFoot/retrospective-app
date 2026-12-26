import {screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HttpResponse, http} from 'msw';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

import {server} from '@/src/mocks/node';
import {useToast} from '@/store/useToasts';
import {cleanup, render} from '@/utils/testUtils';

import * as style from '../AdminDashboard.css';
import type {AdminRole} from '../types';
import {RolesSection} from './RolesSection';

const adminRole: AdminRole = {id: 1, role: 'ADMIN', usersCount: 1};
const userRole: AdminRole = {id: 2, role: 'USER', usersCount: 2};
const moderator: AdminRole = {id: 3, role: 'MODERATOR', usersCount: 0};
const editor: AdminRole = {id: 4, role: 'EDITOR', usersCount: 2};

let modalRoot: HTMLDivElement;

const renderSection = (props: Partial<Parameters<typeof RolesSection>[0]> = {}) =>
	render(
		<RolesSection
			roles={[adminRole, userRole, moderator, editor]}
			isLoading={false}
			error={null}
			onRetry={vi.fn()}
			{...props}
		/>,
	);

describe('RolesSection', () => {
	beforeEach(() => {
		document.getElementById('modal-root')?.remove();
		modalRoot = document.createElement('div');
		modalRoot.id = 'modal-root';
		document.body.append(modalRoot);
		useToast.setState({toasts: []});
	});

	afterEach(() => {
		cleanup();
		modalRoot.remove();
		useToast.setState({toasts: []});
	});

	it('показывает системные роли без кнопок, счётчики пользователей и disabled удаления занятой роли', () => {
		renderSection();

		expect(screen.getByRole('columnheader', {name: 'Название'})).toBeInTheDocument();
		expect(screen.getByRole('columnheader', {name: 'Пользователей'})).toBeInTheDocument();
		expect(screen.getByRole('columnheader', {name: 'Действия'})).toBeInTheDocument();
		expect(screen.getAllByText('системная')).toHaveLength(2);

		expect(screen.queryByRole('button', {name: 'Изменить роль ADMIN'})).not.toBeInTheDocument();
		expect(screen.queryByRole('button', {name: 'Удалить роль ADMIN'})).not.toBeInTheDocument();
		expect(screen.queryByRole('button', {name: 'Изменить роль USER'})).not.toBeInTheDocument();
		expect(screen.queryByRole('button', {name: 'Удалить роль USER'})).not.toBeInTheDocument();

		const moderatorRow = screen.getByText('MODERATOR').closest('tr') as HTMLTableRowElement;
		expect(within(moderatorRow).getByText('никто')).toBeInTheDocument();
		expect(
			within(moderatorRow).getByRole('button', {name: 'Изменить роль MODERATOR'}),
		).toBeEnabled();
		expect(
			within(moderatorRow).getByRole('button', {name: 'Удалить роль MODERATOR'}),
		).toBeEnabled();

		const editorRow = screen.getByText('EDITOR').closest('tr') as HTMLTableRowElement;
		expect(within(editorRow).getByText('2')).toBeInTheDocument();
		const deleteEditor = within(editorRow).getByRole('button', {name: 'Удалить роль EDITOR'});
		expect(deleteEditor).toBeDisabled();
		expect(deleteEditor).toHaveAttribute('title');

		expect(screen.getByRole('table').parentElement).toHaveClass(style.tableWrap);
	});

	it('считает роль системной при isSystem: true, даже если название не ADMIN/USER', () => {
		const auditor: AdminRole = {id: 5, role: 'AUDITOR', usersCount: 0, isSystem: true};
		renderSection({roles: [auditor]});

		const row = screen.getByText('AUDITOR').closest('tr') as HTMLTableRowElement;
		expect(within(row).getByText('системная')).toBeInTheDocument();
		expect(within(row).queryByRole('button')).not.toBeInTheDocument();
	});

	it('удаляет неиспользуемую роль после подтверждения', async () => {
		let deleteUrl = '';
		server.use(
			http.delete('*/api/admin/roles/:id', ({request}) => {
				deleteUrl = new URL(request.url).pathname;
				return new HttpResponse(null, {status: 204});
			}),
		);
		const user = userEvent.setup();
		renderSection({roles: [adminRole, moderator]});

		await user.click(screen.getByRole('button', {name: 'Удалить роль MODERATOR'}));

		const dialog = screen.getByRole('dialog', {name: 'Удалить роль?'});
		expect(within(dialog).getByText(/MODERATOR/)).toBeInTheDocument();
		await user.click(within(dialog).getByRole('button', {name: 'Удалить'}));

		await waitFor(() => expect(deleteUrl).toBe('/api/admin/roles/3'));
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
		expect(useToast.getState().toasts).toEqual([
			expect.objectContaining({message: 'Роль удалена', toastType: 'success'}),
		]);
	});

	it('при 409 показывает тост ошибки и закрывает диалог', async () => {
		server.use(
			http.delete('*/api/admin/roles/:id', () =>
				HttpResponse.json({error: 'Роль назначена 2 пользователям'}, {status: 409}),
			),
		);
		const user = userEvent.setup();
		renderSection({roles: [moderator]});

		await user.click(screen.getByRole('button', {name: 'Удалить роль MODERATOR'}));
		const dialog = screen.getByRole('dialog', {name: 'Удалить роль?'});
		await user.click(within(dialog).getByRole('button', {name: 'Удалить'}));

		await waitFor(() =>
			expect(useToast.getState().toasts).toEqual([
				expect.objectContaining({message: 'Роль назначена 2 пользователям', toastType: 'error'}),
			]),
		);
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it('валидирует название роли и не отправляет невалидные данные', async () => {
		let postCalls = 0;
		server.use(
			http.post('*/api/admin/roles', () => {
				postCalls += 1;
				return HttpResponse.json(adminRole, {status: 201});
			}),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: '+ Роль'}));
		const dialog = screen.getByRole('dialog', {name: 'Новая роль'});
		const input = within(dialog).getByLabelText('Название роли');

		await user.click(within(dialog).getByRole('button', {name: 'Создать'}));
		expect(
			within(dialog).getByText('Название роли: 2–30 символов, латиница, цифры и _, первая — буква'),
		).toBeInTheDocument();
		expect(postCalls).toBe(0);

		await user.type(input, '1bad');
		expect(input).toHaveValue('1BAD');
		await user.click(within(dialog).getByRole('button', {name: 'Создать'}));
		expect(
			within(dialog).getByText('Название роли: 2–30 символов, латиница, цифры и _, первая — буква'),
		).toBeInTheDocument();
		expect(postCalls).toBe(0);
	});

	it('создаёт роль: приводит значение к верхнему регистру, отправляет POST и показывает тост', async () => {
		let body: unknown = null;
		server.use(
			http.post('*/api/admin/roles', async ({request}) => {
				body = await request.json();
				return HttpResponse.json({id: 5, role: 'MODERATOR', usersCount: 0}, {status: 201});
			}),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: '+ Роль'}));
		const dialog = screen.getByRole('dialog', {name: 'Новая роль'});
		const input = within(dialog).getByLabelText('Название роли');

		await user.type(input, 'moderator');
		expect(input).toHaveValue('MODERATOR');
		await user.click(within(dialog).getByRole('button', {name: 'Создать'}));

		await waitFor(() => expect(body).toEqual({value: 'MODERATOR'}));
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
		expect(useToast.getState().toasts).toEqual([
			expect.objectContaining({message: 'Роль создана', toastType: 'success'}),
		]);
	});

	it('обрезает пробелы вокруг названия роли при создании', async () => {
		let body: unknown = null;
		server.use(
			http.post('*/api/admin/roles', async ({request}) => {
				body = await request.json();
				return HttpResponse.json({id: 6, role: 'MOD', usersCount: 0}, {status: 201});
			}),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: '+ Роль'}));
		const dialog = screen.getByRole('dialog', {name: 'Новая роль'});
		await user.type(within(dialog).getByLabelText('Название роли'), ' mod ');
		expect(within(dialog).getByLabelText('Название роли')).toHaveValue(' MOD ');
		await user.click(within(dialog).getByRole('button', {name: 'Создать'}));

		await waitFor(() => expect(body).toEqual({value: 'MOD'}));
	});

	it('показывает серверную ошибку 409 в форме создания роли', async () => {
		server.use(
			http.post('*/api/admin/roles', () =>
				HttpResponse.json({error: 'Такая роль уже есть'}, {status: 409}),
			),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: '+ Роль'}));
		const dialog = screen.getByRole('dialog', {name: 'Новая роль'});
		await user.type(within(dialog).getByLabelText('Название роли'), 'moderator');
		await user.click(within(dialog).getByRole('button', {name: 'Создать'}));

		expect(await within(dialog).findByText('Такая роль уже есть')).toBeInTheDocument();
		expect(screen.getByRole('dialog', {name: 'Новая роль'})).toBeInTheDocument();
	});

	it('переименовывает кастомную роль и показывает тост', async () => {
		let body: unknown = null;
		let patchUrl = '';
		server.use(
			http.patch('*/api/admin/roles/:id', async ({request}) => {
				patchUrl = new URL(request.url).pathname;
				body = await request.json();
				return HttpResponse.json({...moderator, role: 'MOD'});
			}),
		);
		const user = userEvent.setup();
		renderSection({roles: [adminRole, moderator]});

		await user.click(screen.getByRole('button', {name: 'Изменить роль MODERATOR'}));
		const dialog = screen.getByRole('dialog', {name: 'Переименовать роль'});
		const input = within(dialog).getByLabelText('Название роли');
		expect(input).toHaveValue('MODERATOR');

		await user.clear(input);
		await user.type(input, 'mod');
		expect(input).toHaveValue('MOD');
		await user.click(within(dialog).getByRole('button', {name: 'Сохранить'}));

		await waitFor(() => expect(patchUrl).toBe('/api/admin/roles/3'));
		expect(body).toEqual({value: 'MOD'});
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
		expect(useToast.getState().toasts).toEqual([
			expect.objectContaining({message: 'Роль сохранена', toastType: 'success'}),
		]);
	});

	it('фильтрует роли по названию и показывает пустое состояние', async () => {
		const user = userEvent.setup();
		renderSection();

		const search = screen.getByLabelText('Поиск по ролям');
		await user.type(search, 'mode');
		expect(screen.getByText('MODERATOR')).toBeInTheDocument();
		expect(screen.queryByText('ADMIN')).not.toBeInTheDocument();
		expect(screen.queryByText('EDITOR')).not.toBeInTheDocument();

		await user.clear(search);
		await user.type(search, 'неттакой');
		expect(screen.getByText('Ничего не найдено по запросу «неттакой»')).toBeInTheDocument();
	});

	it('показывает загрузку, ошибку и вызывает повтор', async () => {
		const onRetry = vi.fn();
		const {rerender} = render(<RolesSection roles={[]} isLoading error={null} onRetry={onRetry} />);

		expect(screen.getByRole('status')).toHaveTextContent('Загружаем…');

		rerender(
			<RolesSection roles={[]} isLoading={false} error={new Error('boom')} onRetry={onRetry} />,
		);
		expect(screen.getByRole('alert')).toBeInTheDocument();
		await userEvent.setup().click(screen.getByRole('button', {name: 'Повторить'}));
		expect(onRetry).toHaveBeenCalledTimes(1);
	});
});
