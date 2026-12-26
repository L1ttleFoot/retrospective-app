import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {renderHook, waitFor} from '@testing-library/react';
import {HttpResponse, http} from 'msw';
import type {ReactNode} from 'react';
import {describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';

import {
	useAdminReactions,
	useAdminRoles,
	useAdminUsers,
	useCreateReaction,
	useCreateRole,
	useCreateUser,
	useDeleteReaction,
	useDeleteRole,
	useUpdateReaction,
	useUpdateRole,
	useUpdateUserRoles,
} from './hooks';

const role = {id: 3, role: 'MODERATOR', usersCount: 0};
const reaction = {id: 1, name: 'fire', char: '🔥', usageCount: 0};
const user = {id: 'u1', username: 'ivan', displayName: '', isGuest: false, roles: []};

const createWrapper = () => {
	const queryClient = new QueryClient({defaultOptions: {queries: {retry: false}}});
	const wrapper = ({children}: {children: ReactNode}) => (
		<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
	);

	return {queryClient, wrapper};
};

type ListCounts = {users: number; roles: number; reactions: number};

const setupListHandlers = (): ListCounts => {
	const counts: ListCounts = {users: 0, roles: 0, reactions: 0};
	server.use(
		http.get('*/api/admin/users', () => {
			counts.users++;
			return HttpResponse.json({users: []});
		}),
		http.get('*/api/admin/roles', () => {
			counts.roles++;
			return HttpResponse.json({roles: []});
		}),
		http.get('*/api/admin/reactions', () => {
			counts.reactions++;
			return HttpResponse.json({reactions: []});
		}),
	);
	return counts;
};

const waitForInitialLoads = async (counts: ListCounts) => {
	await waitFor(() => expect(counts).toEqual({users: 1, roles: 1, reactions: 1}));
};

describe('admin list hooks', () => {
	it('useAdminUsers запрашивает GET /api/admin/users', async () => {
		const requested: string[] = [];
		server.use(
			http.get('*/api/admin/users', ({request}) => {
				requested.push(new URL(request.url).pathname);
				return HttpResponse.json({users: [user]});
			}),
		);
		const {wrapper} = createWrapper();

		const {result} = renderHook(() => useAdminUsers(), {wrapper});

		await waitFor(() => expect(result.current.data).toEqual([user]));
		expect(requested).toEqual(['/api/admin/users']);
	});

	it('useAdminRoles запрашивает GET /api/admin/roles', async () => {
		const requested: string[] = [];
		server.use(
			http.get('*/api/admin/roles', ({request}) => {
				requested.push(new URL(request.url).pathname);
				return HttpResponse.json({roles: [role]});
			}),
		);
		const {wrapper} = createWrapper();

		const {result} = renderHook(() => useAdminRoles(), {wrapper});

		await waitFor(() => expect(result.current.data).toEqual([role]));
		expect(requested).toEqual(['/api/admin/roles']);
	});

	it('useAdminReactions запрашивает GET /api/admin/reactions', async () => {
		const requested: string[] = [];
		server.use(
			http.get('*/api/admin/reactions', ({request}) => {
				requested.push(new URL(request.url).pathname);
				return HttpResponse.json({reactions: [reaction]});
			}),
		);
		const {wrapper} = createWrapper();

		const {result} = renderHook(() => useAdminReactions(), {wrapper});

		await waitFor(() => expect(result.current.data).toEqual([reaction]));
		expect(requested).toEqual(['/api/admin/reactions']);
	});
});

describe('admin mutation hooks', () => {
	it('useCreateRole после успеха инвалидирует роли и пользователей', async () => {
		const counts = setupListHandlers();
		let body: unknown = null;
		server.use(
			http.post('*/api/admin/roles', async ({request}) => {
				body = await request.json();
				return HttpResponse.json(role, {status: 201});
			}),
		);
		const {wrapper} = createWrapper();
		const {result} = renderHook(
			() => {
				useAdminUsers();
				useAdminRoles();
				useAdminReactions();
				return useCreateRole();
			},
			{wrapper},
		);
		await waitForInitialLoads(counts);

		await result.current.mutateAsync('MODERATOR');

		expect(body).toEqual({value: 'MODERATOR'});
		await waitFor(() => expect(counts).toEqual({users: 2, roles: 2, reactions: 1}));
	});

	it('useUpdateRole после успеха инвалидирует роли и пользователей', async () => {
		const counts = setupListHandlers();
		server.use(http.patch('*/api/admin/roles/:id', () => HttpResponse.json(role)));
		const {wrapper} = createWrapper();
		const {result} = renderHook(
			() => {
				useAdminUsers();
				useAdminRoles();
				useAdminReactions();
				return useUpdateRole();
			},
			{wrapper},
		);
		await waitForInitialLoads(counts);

		await result.current.mutateAsync({id: 3, value: 'MOD'});

		await waitFor(() => expect(counts).toEqual({users: 2, roles: 2, reactions: 1}));
	});

	it('useCreateUser после успеха инвалидирует пользователей и роли', async () => {
		const counts = setupListHandlers();
		server.use(http.post('*/api/admin/users', () => HttpResponse.json(user, {status: 201})));
		const {wrapper} = createWrapper();
		const {result} = renderHook(
			() => {
				useAdminUsers();
				useAdminRoles();
				useAdminReactions();
				return useCreateUser();
			},
			{wrapper},
		);
		await waitForInitialLoads(counts);

		await result.current.mutateAsync({username: 'ivan', password: 'secret1', roleIds: [1]});

		await waitFor(() => expect(counts).toEqual({users: 2, roles: 2, reactions: 1}));
	});

	it('useUpdateUserRoles после успеха инвалидирует пользователей и роли', async () => {
		const counts = setupListHandlers();
		server.use(http.patch('*/api/admin/users/:id/roles', () => HttpResponse.json(user)));
		const {wrapper} = createWrapper();
		const {result} = renderHook(
			() => {
				useAdminUsers();
				useAdminRoles();
				useAdminReactions();
				return useUpdateUserRoles();
			},
			{wrapper},
		);
		await waitForInitialLoads(counts);

		await result.current.mutateAsync({id: 'u1', roleIds: [2]});

		await waitFor(() => expect(counts).toEqual({users: 2, roles: 2, reactions: 1}));
	});

	it('useDeleteRole при успехе инвалидирует роли и пользователей', async () => {
		const counts = setupListHandlers();
		server.use(http.delete('*/api/admin/roles/:id', () => new HttpResponse(null, {status: 204})));
		const {wrapper} = createWrapper();
		const {result} = renderHook(
			() => {
				useAdminUsers();
				useAdminRoles();
				useAdminReactions();
				return useDeleteRole();
			},
			{wrapper},
		);
		await waitForInitialLoads(counts);

		await result.current.mutateAsync(3);

		await waitFor(() => expect(counts).toEqual({users: 2, roles: 2, reactions: 1}));
	});

	it('useDeleteRole при ошибке 409 тоже инвалидирует роли и пользователей', async () => {
		const counts = setupListHandlers();
		server.use(
			http.delete('*/api/admin/roles/:id', () =>
				HttpResponse.json({error: 'Роль назначена 2 пользователям'}, {status: 409}),
			),
		);
		const {wrapper} = createWrapper();
		const {result} = renderHook(
			() => {
				useAdminUsers();
				useAdminRoles();
				useAdminReactions();
				return useDeleteRole();
			},
			{wrapper},
		);
		await waitForInitialLoads(counts);

		await expect(result.current.mutateAsync(3)).rejects.toThrow();

		await waitFor(() => expect(counts).toEqual({users: 2, roles: 2, reactions: 1}));
	});

	it('useCreateReaction инвалидирует реакции', async () => {
		const counts = setupListHandlers();
		server.use(
			http.post('*/api/admin/reactions', () => HttpResponse.json(reaction, {status: 201})),
		);
		const {wrapper} = createWrapper();
		const {result} = renderHook(
			() => {
				useAdminUsers();
				useAdminRoles();
				useAdminReactions();
				return useCreateReaction();
			},
			{wrapper},
		);
		await waitForInitialLoads(counts);

		await result.current.mutateAsync({name: 'fire', char: '🔥'});

		await waitFor(() => expect(counts.reactions).toBe(2));
		expect(counts.users).toBe(1);
		expect(counts.roles).toBe(1);
	});

	it('useUpdateReaction инвалидирует реакции', async () => {
		const counts = setupListHandlers();
		server.use(http.patch('*/api/admin/reactions/:id', () => HttpResponse.json(reaction)));
		const {wrapper} = createWrapper();
		const {result} = renderHook(
			() => {
				useAdminUsers();
				useAdminRoles();
				useAdminReactions();
				return useUpdateReaction();
			},
			{wrapper},
		);
		await waitForInitialLoads(counts);

		await result.current.mutateAsync({id: 1, char: '❤️'});

		await waitFor(() => expect(counts.reactions).toBe(2));
		expect(counts.users).toBe(1);
		expect(counts.roles).toBe(1);
	});

	it('useDeleteReaction при успехе и при ошибке инвалидирует реакции', async () => {
		const counts = setupListHandlers();
		let fail = false;
		server.use(
			http.delete('*/api/admin/reactions/:id', () => {
				if (fail) {
					return HttpResponse.json({error: 'Реакцию уже ставили 3 раз'}, {status: 409});
				}
				return new HttpResponse(null, {status: 204});
			}),
		);
		const {wrapper} = createWrapper();
		const {result} = renderHook(
			() => {
				useAdminUsers();
				useAdminRoles();
				useAdminReactions();
				return useDeleteReaction();
			},
			{wrapper},
		);
		await waitForInitialLoads(counts);

		await result.current.mutateAsync(1);

		await waitFor(() => expect(counts.reactions).toBe(2));
		expect(counts.users).toBe(1);
		expect(counts.roles).toBe(1);

		fail = true;
		await expect(result.current.mutateAsync(1)).rejects.toThrow();

		await waitFor(() => expect(counts.reactions).toBe(3));
		expect(counts.users).toBe(1);
		expect(counts.roles).toBe(1);
	});
});
