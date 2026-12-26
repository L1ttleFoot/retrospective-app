import {HttpResponse, http} from 'msw';
import {describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';

import {
	createReaction,
	createRole,
	createUser,
	deleteReaction,
	deleteRole,
	getAdminErrorMessage,
	getReactions,
	getRoles,
	getUsers,
	updateReaction,
	updateRole,
	updateUserRoles,
} from './api';

const role = {id: 3, role: 'MODERATOR', usersCount: 0};
const reaction = {id: 1, name: 'fire', char: '🔥', usageCount: 0};
const user = {id: 'u1', username: 'ivan', displayName: '', isGuest: false, roles: []};

describe('admin api', () => {
	it('getUsers запрашивает GET /api/admin/users и возвращает массив', async () => {
		let pathname = '';
		server.use(
			http.get('*/api/admin/users', ({request}) => {
				pathname = new URL(request.url).pathname;
				return HttpResponse.json({users: [user]});
			}),
		);

		await expect(getUsers()).resolves.toEqual([user]);
		expect(pathname).toBe('/api/admin/users');
	});

	it('createUser отправляет POST /api/admin/users с телом', async () => {
		let pathname = '';
		let body: unknown = null;
		server.use(
			http.post('*/api/admin/users', async ({request}) => {
				pathname = new URL(request.url).pathname;
				body = await request.json();
				return HttpResponse.json(user, {status: 201});
			}),
		);

		await expect(
			createUser({username: 'ivan', password: 'secret1', roleIds: [1, 2]}),
		).resolves.toEqual(user);
		expect(pathname).toBe('/api/admin/users');
		expect(body).toEqual({username: 'ivan', password: 'secret1', roleIds: [1, 2]});
	});

	it('updateUserRoles отправляет PATCH /api/admin/users/:id/roles', async () => {
		let pathname = '';
		let body: unknown = null;
		server.use(
			http.patch('*/api/admin/users/:id/roles', async ({request}) => {
				pathname = new URL(request.url).pathname;
				body = await request.json();
				return HttpResponse.json(user);
			}),
		);

		await expect(updateUserRoles({id: 'u1', roleIds: [2]})).resolves.toEqual(user);
		expect(pathname).toBe('/api/admin/users/u1/roles');
		expect(body).toEqual({roleIds: [2]});
	});

	it('getRoles запрашивает GET /api/admin/roles и возвращает массив', async () => {
		let pathname = '';
		server.use(
			http.get('*/api/admin/roles', ({request}) => {
				pathname = new URL(request.url).pathname;
				return HttpResponse.json({roles: [role]});
			}),
		);

		await expect(getRoles()).resolves.toEqual([role]);
		expect(pathname).toBe('/api/admin/roles');
	});

	it('createRole отправляет POST /api/admin/roles с value', async () => {
		let pathname = '';
		let body: unknown = null;
		server.use(
			http.post('*/api/admin/roles', async ({request}) => {
				pathname = new URL(request.url).pathname;
				body = await request.json();
				return HttpResponse.json(role, {status: 201});
			}),
		);

		await expect(createRole('MODERATOR')).resolves.toEqual(role);
		expect(pathname).toBe('/api/admin/roles');
		expect(body).toEqual({value: 'MODERATOR'});
	});

	it('updateRole отправляет PATCH /api/admin/roles/:id с value', async () => {
		let pathname = '';
		let body: unknown = null;
		server.use(
			http.patch('*/api/admin/roles/:id', async ({request}) => {
				pathname = new URL(request.url).pathname;
				body = await request.json();
				return HttpResponse.json({...role, role: 'MOD'});
			}),
		);

		await expect(updateRole({id: 3, value: 'MOD'})).resolves.toEqual({...role, role: 'MOD'});
		expect(pathname).toBe('/api/admin/roles/3');
		expect(body).toEqual({value: 'MOD'});
	});

	it('deleteRole отправляет DELETE /api/admin/roles/:id и принимает 204', async () => {
		let pathname = '';
		server.use(
			http.delete('*/api/admin/roles/:id', ({request}) => {
				pathname = new URL(request.url).pathname;
				return new HttpResponse(null, {status: 204});
			}),
		);

		await expect(deleteRole(3)).resolves.toBeUndefined();
		expect(pathname).toBe('/api/admin/roles/3');
	});

	it('getReactions запрашивает GET /api/admin/reactions и возвращает массив', async () => {
		let pathname = '';
		server.use(
			http.get('*/api/admin/reactions', ({request}) => {
				pathname = new URL(request.url).pathname;
				return HttpResponse.json({reactions: [reaction]});
			}),
		);

		await expect(getReactions()).resolves.toEqual([reaction]);
		expect(pathname).toBe('/api/admin/reactions');
	});

	it('createReaction отправляет POST /api/admin/reactions с name и char', async () => {
		let pathname = '';
		let body: unknown = null;
		server.use(
			http.post('*/api/admin/reactions', async ({request}) => {
				pathname = new URL(request.url).pathname;
				body = await request.json();
				return HttpResponse.json(reaction, {status: 201});
			}),
		);

		await expect(createReaction({name: 'fire', char: '🔥'})).resolves.toEqual(reaction);
		expect(pathname).toBe('/api/admin/reactions');
		expect(body).toEqual({name: 'fire', char: '🔥'});
	});

	it('updateReaction отправляет PATCH /api/admin/reactions/:id только с char', async () => {
		let pathname = '';
		let body: unknown = null;
		server.use(
			http.patch('*/api/admin/reactions/:id', async ({request}) => {
				pathname = new URL(request.url).pathname;
				body = await request.json();
				return HttpResponse.json({...reaction, char: '❤️'});
			}),
		);

		await expect(updateReaction({id: 1, char: '❤️'})).resolves.toEqual({...reaction, char: '❤️'});
		expect(pathname).toBe('/api/admin/reactions/1');
		expect(body).toEqual({char: '❤️'});
	});

	it('deleteReaction отправляет DELETE /api/admin/reactions/:id и принимает 204', async () => {
		let pathname = '';
		server.use(
			http.delete('*/api/admin/reactions/:id', ({request}) => {
				pathname = new URL(request.url).pathname;
				return new HttpResponse(null, {status: 204});
			}),
		);

		await expect(deleteReaction(1)).resolves.toBeUndefined();
		expect(pathname).toBe('/api/admin/reactions/1');
	});

	it('getAdminErrorMessage берёт error из ответа axios и даёт fallback для неизвестной ошибки', () => {
		expect(
			getAdminErrorMessage({isAxiosError: true, response: {data: {error: 'Роль занята'}}}),
		).toBe('Роль занята');
		expect(getAdminErrorMessage(new Error('boom'))).toBe('Не удалось выполнить действие');
		expect(getAdminErrorMessage({isAxiosError: true, response: {data: {error: 123}}})).toBe(
			'Не удалось выполнить действие',
		);
	});
});
