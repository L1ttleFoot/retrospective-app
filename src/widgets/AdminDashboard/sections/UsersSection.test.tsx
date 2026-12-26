import {screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HttpResponse, http} from 'msw';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

import {server} from '@/src/mocks/node';
import {useAuth} from '@/store/useAuth';
import {useToast} from '@/store/useToasts';
import {cleanup, render} from '@/utils/testUtils';

import * as style from '../AdminDashboard.css';
import type {AdminRole, AdminUser} from '../types';
import {UsersSection} from './UsersSection';

const roles: AdminRole[] = [
	{id: 1, role: 'ADMIN', usersCount: 1},
	{id: 2, role: 'USER', usersCount: 1},
];

const ivan: AdminUser = {
	id: 'u1',
	username: 'ivan',
	displayName: 'Иван Петров',
	isGuest: false,
	roles: ['USER'],
};
const anya: AdminUser = {id: 'u2', username: '', displayName: 'Аня', isGuest: true, roles: []};
const adminUser: AdminUser = {
	id: 'u3',
	username: 'root',
	displayName: 'Админ',
	isGuest: false,
	roles: ['ADMIN'],
};

let modalRoot: HTMLDivElement;

const renderSection = (props: Partial<Parameters<typeof UsersSection>[0]> = {}) =>
	render(
		<UsersSection
			users={[ivan, anya]}
			roles={roles}
			isLoading={false}
			error={null}
			onRetry={vi.fn()}
			{...props}
		/>,
	);

describe('UsersSection', () => {
	beforeEach(() => {
		document.getElementById('modal-root')?.remove();
		modalRoot = document.createElement('div');
		modalRoot.id = 'modal-root';
		document.body.append(modalRoot);
		useToast.setState({toasts: []});
		useAuth.setState({userData: undefined, isAuth: false});
	});

	afterEach(() => {
		cleanup();
		modalRoot.remove();
		useToast.setState({toasts: []});
		useAuth.setState({userData: undefined, isAuth: false});
	});

	it('показывает таблицу, гостя без @, роли чипами и «без ролей»', () => {
		renderSection({users: [ivan, anya, adminUser]});

		expect(screen.getByRole('columnheader', {name: 'Пользователь'})).toBeInTheDocument();
		expect(screen.getByRole('columnheader', {name: 'Роли'})).toBeInTheDocument();
		expect(screen.getByRole('columnheader', {name: 'Действия'})).toBeInTheDocument();

		const ivanRow = screen.getByText('Иван Петров').closest('tr') as HTMLTableRowElement;
		expect(within(ivanRow).getByText('И')).toBeInTheDocument();
		expect(within(ivanRow).getByText('@ivan')).toBeInTheDocument();
		const userChip = within(ivanRow).getByText('USER');
		expect(userChip).not.toHaveClass(style.chipAdmin);

		const adminRow = screen.getByText('Админ').closest('tr') as HTMLTableRowElement;
		expect(within(adminRow).getByText('ADMIN')).toHaveClass(style.chipAdmin);

		const anyaRow = screen.getByText('Аня').closest('tr') as HTMLTableRowElement;
		expect(within(anyaRow).getByText('гость')).toBeInTheDocument();
		expect(within(anyaRow).queryByText(/^@/)).not.toBeInTheDocument();
		expect(within(anyaRow).getByText('без ролей')).toBeInTheDocument();

		expect(screen.getByRole('table').parentElement).toHaveClass(style.tableWrap);
	});

	it('рендерит пользователей без warning о key', () => {
		const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
		renderSection({users: [ivan, adminUser, anya]});

		const keyWarnings = errorSpy.mock.calls.filter((args) =>
			args.some((arg) => typeof arg === 'string' && arg.includes('unique "key"')),
		);
		expect(keyWarnings).toHaveLength(0);
		errorSpy.mockRestore();
	});

	it('берёт первую руну имени для аватара, не ломая эмодзи', () => {
		const cat: AdminUser = {
			id: 'u4',
			username: 'cat',
			displayName: '🐱 Кот',
			isGuest: false,
			roles: [],
		};
		renderSection({users: [cat]});

		const row = screen.getByText('🐱 Кот').closest('tr') as HTMLTableRowElement;
		expect(within(row).getByText('🐱')).toBeInTheDocument();
	});

	it('фильтрует по имени и логину без учёта регистра и показывает пустое состояние', async () => {
		const user = userEvent.setup();
		renderSection({users: [ivan, anya]});

		const search = screen.getByLabelText('Поиск по пользователям');

		await user.type(search, 'IVAN');
		expect(screen.getByText('Иван Петров')).toBeInTheDocument();
		expect(screen.queryByText('Аня')).not.toBeInTheDocument();

		await user.clear(search);
		await user.type(search, 'аня');
		expect(screen.getByText('Аня')).toBeInTheDocument();
		expect(screen.queryByText('Иван Петров')).not.toBeInTheDocument();

		await user.clear(search);
		await user.type(search, 'неттакого');
		expect(screen.getByText('Ничего не найдено по запросу «неттакого»')).toBeInTheDocument();
	});

	it('блокирует свою строку по id', () => {
		useAuth.setState({
			userData: {
				id: 'u1',
				username: 'other',
				displayName: 'Иван Петров',
				roles: [],
				token: 'token',
				isGuest: false,
			},
			isAuth: true,
		});
		renderSection({users: [ivan, anya]});

		const ownButton = screen.getByRole('button', {name: 'Изменить роли Иван Петров'});
		expect(ownButton).toBeDisabled();
		expect(ownButton).toHaveAttribute('title', 'Нельзя менять свои роли');
		expect(screen.getByRole('button', {name: 'Изменить роли Аня'})).toBeEnabled();
	});

	it('открывает шторку нового пользователя и не отправляет невалидную форму', async () => {
		let postCalls = 0;
		server.use(
			http.post('*/api/admin/users', () => {
				postCalls += 1;
				return HttpResponse.json(ivan, {status: 201});
			}),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: '+ Пользователь'}));

		expect(screen.getByRole('dialog', {name: 'Новый пользователь'})).toBeInTheDocument();
		expect(screen.getByLabelText('Логин')).toBeInTheDocument();
		expect(screen.getByLabelText('Пароль')).toBeInTheDocument();
		const roleGroup = screen.getByRole('group', {name: 'Роли'});
		expect(within(roleGroup).getByRole('checkbox', {name: /ADMIN/})).toBeInTheDocument();
		expect(within(roleGroup).getByRole('checkbox', {name: /USER/})).toBeInTheDocument();
		expect(
			screen.getByText('Без роли USER пользователь не сможет создавать доски'),
		).toBeInTheDocument();

		await user.click(screen.getByRole('button', {name: 'Создать'}));
		expect(screen.getByText('Логин: 3–32 символа, латиница, цифры и _')).toBeInTheDocument();
		expect(screen.getByText('Пароль должен быть не короче 6 символов')).toBeInTheDocument();
		expect(postCalls).toBe(0);

		await user.type(screen.getByLabelText('Логин'), 'ab');
		await user.type(screen.getByLabelText('Пароль'), '12345');
		await user.click(screen.getByRole('button', {name: 'Создать'}));
		expect(screen.getByText('Логин: 3–32 символа, латиница, цифры и _')).toBeInTheDocument();
		expect(screen.getByText('Пароль должен быть не короче 6 символов')).toBeInTheDocument();
		expect(postCalls).toBe(0);
	});

	it('создаёт пользователя, закрывает шторку и показывает тост', async () => {
		let body: unknown = null;
		server.use(
			http.post('*/api/admin/users', async ({request}) => {
				body = await request.json();
				return HttpResponse.json(
					{id: 'u5', username: 'new_user', displayName: '', isGuest: false, roles: []},
					{status: 201},
				);
			}),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: '+ Пользователь'}));
		await user.type(screen.getByLabelText('Логин'), 'new_user');
		await user.type(screen.getByLabelText('Пароль'), 'secret1');
		await user.click(screen.getByRole('checkbox', {name: /USER/}));
		await user.click(screen.getByRole('button', {name: 'Создать'}));

		await waitFor(() =>
			expect(body).toEqual({username: 'new_user', password: 'secret1', roleIds: [2]}),
		);
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
		expect(useToast.getState().toasts).toEqual([
			expect.objectContaining({message: 'Пользователь создан', toastType: 'success'}),
		]);
	});

	it('показывает серверную ошибку 409 под полем логина и оставляет шторку открытой', async () => {
		server.use(
			http.post('*/api/admin/users', () =>
				HttpResponse.json({error: 'Логин уже занят'}, {status: 409}),
			),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: '+ Пользователь'}));
		await user.type(screen.getByLabelText('Логин'), 'ivan');
		await user.type(screen.getByLabelText('Пароль'), 'secret1');
		await user.click(screen.getByRole('button', {name: 'Создать'}));

		expect(await screen.findByText('Логин уже занят')).toBeInTheDocument();
		const loginInput = screen.getByLabelText('Логин');
		expect(loginInput).toHaveAttribute('aria-invalid', 'true');
		expect(loginInput).toHaveAccessibleDescription('Логин уже занят');
		expect(screen.getByRole('dialog', {name: 'Новый пользователь'})).toBeInTheDocument();
		expect(useToast.getState().toasts).toHaveLength(0);
	});

	it('редактирует роли чужого пользователя: отмечает текущие по именам ролей, шлёт PATCH по id и показывает тост', async () => {
		let body: unknown = null;
		let patchUrl = '';
		server.use(
			http.patch('*/api/admin/users/:id/roles', async ({request}) => {
				patchUrl = new URL(request.url).pathname;
				body = await request.json();
				return HttpResponse.json({...ivan, roles: ['ADMIN']});
			}),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: 'Изменить роли Иван Петров'}));

		const dialog = screen.getByRole('dialog', {name: 'Роли пользователя'});
		expect(within(dialog).getByText('Иван Петров')).toBeInTheDocument();
		expect(within(dialog).getByText('@ivan')).toBeInTheDocument();
		const roleGroup = within(dialog).getByRole('group', {name: 'Роли'});
		const adminCheckbox = within(roleGroup).getByRole('checkbox', {name: /ADMIN/});
		const userCheckbox = within(roleGroup).getByRole('checkbox', {name: /USER/});
		expect(userCheckbox).toBeChecked();
		expect(adminCheckbox).not.toBeChecked();

		await user.click(userCheckbox);
		await user.click(adminCheckbox);
		await user.click(within(dialog).getByRole('button', {name: 'Сохранить'}));

		await waitFor(() => expect(patchUrl).toBe('/api/admin/users/u1/roles'));
		expect(body).toEqual({roleIds: [1]});
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
		expect(useToast.getState().toasts).toEqual([
			expect.objectContaining({message: 'Роли обновлены', toastType: 'success'}),
		]);
	});

	it('не падает в шторке ролей, если список ролей не загрузился', async () => {
		const user = userEvent.setup();
		renderSection({roles: []});

		await user.click(screen.getByRole('button', {name: 'Изменить роли Иван Петров'}));

		const dialog = screen.getByRole('dialog', {name: 'Роли пользователя'});
		expect(within(dialog).getByText('Иван Петров')).toBeInTheDocument();
		expect(within(dialog).queryByRole('checkbox')).not.toBeInTheDocument();
	});

	it('показывает ошибку сервера в шторке ролей пользователя', async () => {
		server.use(
			http.patch('*/api/admin/users/:id/roles', () =>
				HttpResponse.json({error: 'Неизвестная роль'}, {status: 400}),
			),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: 'Изменить роли Иван Петров'}));
		const dialog = screen.getByRole('dialog', {name: 'Роли пользователя'});
		await user.click(within(dialog).getByRole('button', {name: 'Сохранить'}));

		expect(await within(dialog).findByText('Неизвестная роль')).toBeInTheDocument();
		expect(screen.getByRole('dialog', {name: 'Роли пользователя'})).toBeInTheDocument();
	});
});
