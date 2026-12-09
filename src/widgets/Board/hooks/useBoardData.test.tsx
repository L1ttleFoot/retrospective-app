import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {act, renderHook, waitFor} from '@testing-library/react';
import type {AxiosError} from 'axios';
import {HttpResponse, http} from 'msw';
import type {ReactNode} from 'react';
import {BrowserRouter} from 'react-router-dom';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';

import {useBoardData} from './useBoardData';

const setBoardId = (id?: string) => window.history.replaceState(null, '', id ? `/?id=${id}` : '/');

const createWrapper = () => {
	const queryClient = new QueryClient({defaultOptions: {queries: {retry: false}}});
	const wrapper = ({children}: {children: ReactNode}) => (
		<QueryClientProvider client={queryClient}>
			<BrowserRouter>{children}</BrowserRouter>
		</QueryClientProvider>
	);

	return {queryClient, wrapper};
};

beforeEach(() => setBoardId());

afterEach(() => setBoardId());

describe('useBoardData', () => {
	it('запрашивает секции текущей доски и возвращает их', async () => {
		const requested: string[] = [];
		server.use(
			http.get('*/api/boards/:boardId/sections', ({request, params}) => {
				requested.push(new URL(request.url).pathname);
				return HttpResponse.json({
					boardTitle: `Board ${params.boardId}`,
					sections: [{id: `${params.boardId}-s1`, title: 'Good'}],
				});
			}),
		);
		setBoardId('b1');
		const {queryClient, wrapper} = createWrapper();

		const {result} = renderHook(() => useBoardData(), {wrapper});

		expect(result.current.sectionsData).toBeUndefined();
		expect(result.current.isPending).toBe(true);

		await waitFor(() =>
			expect(result.current.sectionsData).toEqual({
				boardTitle: 'Board b1',
				sections: [{id: 'b1-s1', title: 'Good'}],
			}),
		);
		expect(result.current.isPending).toBe(false);
		expect(result.current.error).toBeNull();
		expect(requested).toEqual([expect.stringMatching(/\/api\/boards\/b1\/sections$/)]);
		expect(queryClient.getQueryCache().find({queryKey: ['sections', 'b1']})).toBeDefined();
	});

	it('не отправляет запрос при пустом currentBoardId (enabled: false)', async () => {
		let calls = 0;
		server.use(
			http.get('*/api/boards/:boardId/sections', () => {
				calls++;
				return HttpResponse.json({sections: []});
			}),
		);
		const {wrapper} = createWrapper();

		const {result} = renderHook(() => useBoardData(), {wrapper});

		await act(() => new Promise((resolve) => setTimeout(resolve, 50)));

		expect(calls).toBe(0);
		expect(result.current.sectionsData).toBeUndefined();
	});

	it('при смене currentBoardId в store запрашивает секции новой доски', async () => {
		const requested: string[] = [];
		server.use(
			http.get('*/api/boards/:boardId/sections', ({request, params}) => {
				requested.push(new URL(request.url).pathname);
				return HttpResponse.json({
					boardTitle: `Board ${params.boardId}`,
					sections: [{id: `${params.boardId}-s1`}],
				});
			}),
		);
		setBoardId('b1');
		const {wrapper} = createWrapper();
		const {result} = renderHook(() => useBoardData(), {wrapper});

		await waitFor(() =>
			expect(result.current.sectionsData).toEqual({
				boardTitle: 'Board b1',
				sections: [{id: 'b1-s1'}],
			}),
		);

		act(() => {
			window.history.pushState(null, '', '/?id=b2');
			window.dispatchEvent(new PopStateEvent('popstate'));
		});

		await waitFor(() =>
			expect(result.current.sectionsData).toEqual({
				boardTitle: 'Board b2',
				sections: [{id: 'b2-s1'}],
			}),
		);
		expect(requested).toHaveLength(2);
		expect(requested[1]).toMatch(/\/api\/boards\/b2\/sections$/);
	});

	it('при ошибке сервера возвращает error и не отдаёт данные', async () => {
		server.use(
			http.get('*/api/boards/:boardId/sections', () =>
				HttpResponse.json({message: 'boom'}, {status: 500}),
			),
		);
		setBoardId('b1');
		const {wrapper} = createWrapper();

		const {result} = renderHook(() => useBoardData(), {wrapper});

		await waitFor(() => expect(result.current.error).not.toBeNull());
		expect((result.current.error as AxiosError).response?.status).toBe(500);
		expect(result.current.isPending).toBe(false);
		expect(result.current.sectionsData).toBeUndefined();
	});

	it('не переводит закешированную пустую доску в pending при повторном входе', async () => {
		server.use(
			http.get('*/api/boards/:boardId/sections', () =>
				HttpResponse.json({boardTitle: 'Empty', sections: []}),
			),
		);
		setBoardId('b1');
		const queryClient = new QueryClient({defaultOptions: {queries: {retry: false}}});
		const wrapper = ({children}: {children: ReactNode}) => (
			<QueryClientProvider client={queryClient}>
				<BrowserRouter>{children}</BrowserRouter>
			</QueryClientProvider>
		);

		const first = renderHook(() => useBoardData(), {wrapper});
		await waitFor(() => expect(first.result.current.isPending).toBe(false));
		expect(first.result.current.sectionsData).toEqual({boardTitle: 'Empty', sections: []});
		first.unmount();

		const second = renderHook(() => useBoardData(), {wrapper});
		expect(second.result.current.isPending).toBe(false);
		expect(second.result.current.sectionsData).toEqual({boardTitle: 'Empty', sections: []});
	});
});
