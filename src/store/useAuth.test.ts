import {HttpResponse, http} from 'msw';
import {afterEach, describe, expect, it} from 'vitest';

import {queryClient} from '@/src/app/queryClient';
import {server} from '@/src/mocks/node';

import {useAuth} from './useAuth';

describe('useAuth', () => {
	afterEach(() => {
		queryClient.clear();
		useAuth.setState({userData: undefined, isAuth: false, isReady: false});
	});

	it('logout очищает кэш запросов предыдущего пользователя', async () => {
		server.use(http.get('*/api/auth/logout', () => new HttpResponse(null, {status: 204})));
		queryClient.setQueryData(['boards'], {boards: [{id: 'b1', title: 'Чужая доска'}]});
		useAuth.setState({
			userData: {id: 'u1', username: 'u', displayName: '', roles: [], token: 't', isGuest: false},
			isAuth: true,
		});

		await useAuth.getState().logout();

		expect(queryClient.getQueryData(['boards'])).toBeUndefined();
		expect(useAuth.getState().isAuth).toBe(false);
		expect(useAuth.getState().userData).toBeUndefined();
	});
});
