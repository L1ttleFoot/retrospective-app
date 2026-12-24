import {screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HttpResponse, http} from 'msw';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';
import {useAuth} from '@/store/useAuth';
import {render} from '@/utils/testUtils';

import {CreateBoard} from './CreateBoard';

const USER = {
	id: 'u1',
	username: 'ivan',
	displayName: 'Иван',
	token: 't',
	roles: [],
	isGuest: false,
};

describe('CreateBoard', () => {
	beforeEach(() => {
		useAuth.setState({isAuth: true, userData: USER});
	});

	afterEach(() => {
		useAuth.setState({isAuth: false, userData: undefined});
		window.history.replaceState(null, '', '/');
	});

	it('создаёт доску по Enter в поле и отправляет название без пробелов', async () => {
		const user = userEvent.setup();
		let body: {title: string} | null = null;
		server.use(
			http.post('*/api/boards', async ({request}) => {
				body = (await request.json()) as {title: string};
				return HttpResponse.json({id: 'b1', title: body.title, ownerId: USER.id});
			}),
		);

		render(<CreateBoard />);

		const input = screen.getByRole('textbox', {name: 'Название доски'});
		await user.type(input, 'Новая доска ');
		await user.keyboard('{Enter}');

		await waitFor(() => expect(body).toEqual({title: 'Новая доска', ownerId: USER.id}));
	});

	it('не создаёт доску из пробелов и показывает ошибку', async () => {
		const user = userEvent.setup();
		let requests = 0;
		server.use(
			http.post('*/api/boards', () => {
				requests++;
				return HttpResponse.json({id: 'b1', title: 'x', ownerId: USER.id});
			}),
		);

		render(<CreateBoard />);

		const input = screen.getByRole('textbox', {name: 'Название доски'});
		await user.type(input, '   ');
		await user.click(screen.getByRole('button', {name: 'Создать доску'}));

		expect(await screen.findByText('Введите название доски')).toBeInTheDocument();
		expect(input).toHaveAttribute('aria-invalid', 'true');
		expect(requests).toBe(0);
	});

	it('снимает ошибку при вводе текста', async () => {
		const user = userEvent.setup();

		render(<CreateBoard />);

		const input = screen.getByRole('textbox', {name: 'Название доски'});
		await user.click(screen.getByRole('button', {name: 'Создать доску'}));
		expect(await screen.findByText('Введите название доски')).toBeInTheDocument();

		await user.type(input, 'Доска');

		expect(screen.queryByText('Введите название доски')).not.toBeInTheDocument();
	});
});
