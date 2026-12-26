import {screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HttpResponse, http} from 'msw';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

import {server} from '@/src/mocks/node';
import {useToast} from '@/store/useToasts';
import {cleanup, render} from '@/utils/testUtils';

import * as style from '../AdminDashboard.css';
import type {AdminReaction} from '../types';
import {ReactionsSection} from './ReactionsSection';

const thumbsUp: AdminReaction = {id: 1, name: 'thumbsUp', char: '👍', usageCount: 2};
const fire: AdminReaction = {id: 2, name: 'fire', char: '🔥', usageCount: 0};
const heart: AdminReaction = {id: 3, name: 'heart', char: '❤️', usageCount: 0};

const NAME_ERROR = 'Название реакции: латиница, цифры, _ и -, начинается с буквы (до 32)';
const CHAR_ERROR = 'Укажите символ (1–8 знаков)';

let modalRoot: HTMLDivElement;

const renderSection = (props: Partial<Parameters<typeof ReactionsSection>[0]> = {}) =>
	render(
		<ReactionsSection
			reactions={[thumbsUp, fire, heart]}
			isLoading={false}
			error={null}
			onRetry={vi.fn()}
			{...props}
		/>,
	);

describe('ReactionsSection', () => {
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

	it('показывает колонки, моноширинное имя, символ, счётчик и disabled удаления используемой реакции', () => {
		renderSection();

		expect(screen.getByRole('columnheader', {name: 'Название'})).toBeInTheDocument();
		expect(screen.getByRole('columnheader', {name: 'Символ'})).toBeInTheDocument();
		expect(screen.getByRole('columnheader', {name: 'Использований'})).toBeInTheDocument();
		expect(screen.getByRole('columnheader', {name: 'Действия'})).toBeInTheDocument();

		const thumbsUpRow = screen.getByText('thumbsUp').closest('tr') as HTMLTableRowElement;
		expect(screen.getByText('thumbsUp')).toHaveClass(style.mono);
		expect(within(thumbsUpRow).getByText('👍')).toBeInTheDocument();
		expect(within(thumbsUpRow).getByText('2')).toBeInTheDocument();
		expect(
			within(thumbsUpRow).getByRole('button', {name: 'Изменить реакцию thumbsUp'}),
		).toBeEnabled();
		const deleteThumbsUp = within(thumbsUpRow).getByRole('button', {
			name: 'Удалить реакцию thumbsUp',
		});
		expect(deleteThumbsUp).toBeDisabled();
		expect(deleteThumbsUp).toHaveAttribute('title');

		const fireRow = screen.getByText('fire').closest('tr') as HTMLTableRowElement;
		expect(within(fireRow).getByText('🔥')).toBeInTheDocument();
		expect(within(fireRow).getByText('0')).toBeInTheDocument();
		expect(within(fireRow).getByRole('button', {name: 'Удалить реакцию fire'})).toBeEnabled();
	});

	it('валидирует название и символ и не отправляет невалидные данные', async () => {
		let postCalls = 0;
		server.use(
			http.post('*/api/admin/reactions', () => {
				postCalls += 1;
				return HttpResponse.json(fire, {status: 201});
			}),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: '+ Реакция'}));
		const dialog = screen.getByRole('dialog', {name: 'Новая реакция'});
		const nameInput = within(dialog).getByLabelText('Название');
		const charInput = within(dialog).getByLabelText('Символ');
		expect(nameInput).toHaveAttribute('placeholder', 'thumbsUp');

		await user.click(within(dialog).getByRole('button', {name: 'Создать'}));
		expect(within(dialog).getByText(NAME_ERROR)).toBeInTheDocument();
		expect(within(dialog).getByText(CHAR_ERROR)).toBeInTheDocument();
		expect(postCalls).toBe(0);

		await user.type(nameInput, '1bad');
		await user.type(charInput, '123456789');
		await user.click(within(dialog).getByRole('button', {name: 'Создать'}));
		expect(within(dialog).getByText(NAME_ERROR)).toBeInTheDocument();
		expect(within(dialog).getByText(CHAR_ERROR)).toBeInTheDocument();
		expect(postCalls).toBe(0);
	});

	it('создаёт реакцию, отправляет POST с name и char и показывает тост', async () => {
		let body: unknown = null;
		server.use(
			http.post('*/api/admin/reactions', async ({request}) => {
				body = await request.json();
				return HttpResponse.json({id: 4, name: 'party', char: '🎉', usageCount: 0}, {status: 201});
			}),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: '+ Реакция'}));
		const dialog = screen.getByRole('dialog', {name: 'Новая реакция'});
		await user.type(within(dialog).getByLabelText('Название'), 'party');
		await user.type(within(dialog).getByLabelText('Символ'), '🎉');
		await user.click(within(dialog).getByRole('button', {name: 'Создать'}));

		await waitFor(() => expect(body).toEqual({name: 'party', char: '🎉'}));
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
		expect(useToast.getState().toasts).toEqual([
			expect.objectContaining({message: 'Реакция создана', toastType: 'success'}),
		]);
	});

	it('показывает серверную ошибку 409 в форме создания реакции', async () => {
		server.use(
			http.post('*/api/admin/reactions', () =>
				HttpResponse.json(
					{error: 'Реакция с таким названием или символом уже есть'},
					{status: 409},
				),
			),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: '+ Реакция'}));
		const dialog = screen.getByRole('dialog', {name: 'Новая реакция'});
		await user.type(within(dialog).getByLabelText('Название'), 'fire');
		await user.type(within(dialog).getByLabelText('Символ'), '🔥');
		await user.click(within(dialog).getByRole('button', {name: 'Создать'}));

		expect(
			await within(dialog).findByText('Реакция с таким названием или символом уже есть'),
		).toBeInTheDocument();
		expect(screen.getByRole('dialog', {name: 'Новая реакция'})).toBeInTheDocument();
	});

	it('редактирует только символ: name только для чтения, PATCH с {char}, тост', async () => {
		let body: unknown = null;
		let patchUrl = '';
		server.use(
			http.patch('*/api/admin/reactions/:id', async ({request}) => {
				patchUrl = new URL(request.url).pathname;
				body = await request.json();
				return HttpResponse.json({...thumbsUp, char: '❤️'});
			}),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: 'Изменить реакцию thumbsUp'}));
		const dialog = screen.getByRole('dialog', {name: 'Изменить реакцию'});
		const nameInput = within(dialog).getByLabelText('Название');
		const charInput = within(dialog).getByLabelText('Символ');
		expect(nameInput).toHaveValue('thumbsUp');
		expect(nameInput).toHaveAttribute('readonly');
		expect(charInput).toHaveValue('👍');

		await user.clear(charInput);
		await user.type(charInput, '❤️');
		await user.click(within(dialog).getByRole('button', {name: 'Сохранить'}));

		await waitFor(() => expect(patchUrl).toBe('/api/admin/reactions/1'));
		expect(body).toEqual({char: '❤️'});
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
		expect(useToast.getState().toasts).toEqual([
			expect.objectContaining({message: 'Реакция сохранена', toastType: 'success'}),
		]);
	});

	it('удаляет неиспользуемую реакцию после подтверждения', async () => {
		let deleteUrl = '';
		server.use(
			http.delete('*/api/admin/reactions/:id', ({request}) => {
				deleteUrl = new URL(request.url).pathname;
				return new HttpResponse(null, {status: 204});
			}),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: 'Удалить реакцию fire'}));

		const dialog = screen.getByRole('dialog', {name: 'Удалить реакцию?'});
		expect(within(dialog).getByText(/fire/)).toBeInTheDocument();
		await user.click(within(dialog).getByRole('button', {name: 'Удалить'}));

		await waitFor(() => expect(deleteUrl).toBe('/api/admin/reactions/2'));
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
		expect(useToast.getState().toasts).toEqual([
			expect.objectContaining({message: 'Реакция удалена', toastType: 'success'}),
		]);
	});

	it('при 409 показывает тост ошибки и закрывает диалог', async () => {
		server.use(
			http.delete('*/api/admin/reactions/:id', () =>
				HttpResponse.json({error: 'Реакцию уже ставили 3 раз'}, {status: 409}),
			),
		);
		const user = userEvent.setup();
		renderSection();

		await user.click(screen.getByRole('button', {name: 'Удалить реакцию fire'}));
		const dialog = screen.getByRole('dialog', {name: 'Удалить реакцию?'});
		await user.click(within(dialog).getByRole('button', {name: 'Удалить'}));

		await waitFor(() =>
			expect(useToast.getState().toasts).toEqual([
				expect.objectContaining({message: 'Реакцию уже ставили 3 раз', toastType: 'error'}),
			]),
		);
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it('фильтрует по названию и символу и показывает пустое состояние', async () => {
		const user = userEvent.setup();
		renderSection();

		const search = screen.getByLabelText('Поиск по реакциям');
		await user.type(search, 'fire');
		expect(screen.getByText('fire')).toBeInTheDocument();
		expect(screen.queryByText('thumbsUp')).not.toBeInTheDocument();

		await user.clear(search);
		await user.type(search, '👍');
		expect(screen.getByText('thumbsUp')).toBeInTheDocument();
		expect(screen.queryByText('fire')).not.toBeInTheDocument();

		await user.clear(search);
		await user.type(search, 'неттакой');
		expect(screen.getByText('Ничего не найдено по запросу «неттакой»')).toBeInTheDocument();
	});

	it('показывает загрузку, ошибку и вызывает повтор', async () => {
		const onRetry = vi.fn();
		const {rerender} = render(
			<ReactionsSection reactions={[]} isLoading error={null} onRetry={onRetry} />,
		);

		expect(screen.getByRole('status')).toHaveTextContent('Загружаем…');

		rerender(
			<ReactionsSection
				reactions={[]}
				isLoading={false}
				error={new Error('boom')}
				onRetry={onRetry}
			/>,
		);
		expect(screen.getByRole('alert')).toBeInTheDocument();
		await userEvent.setup().click(screen.getByRole('button', {name: 'Повторить'}));
		expect(onRetry).toHaveBeenCalledTimes(1);
	});
});
