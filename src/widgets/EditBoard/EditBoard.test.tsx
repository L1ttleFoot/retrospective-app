import {HttpResponse, delay, http} from 'msw';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

import {server} from '@/src/mocks/node';
import {useToast} from '@/store/useToasts';
import {fireEvent, render, screen, waitFor} from '@/utils/testUtils';

import {TBoard} from '../Board/api';
import {EditBoard} from './EditBoard';

const board: TBoard = {
	id: 'b1',
	title: 'Ретро спринта 14',
	ownerId: 'u1',
	createdAt: '2026-12-14T10:00:00Z',
	isLocked: false,
	sections: [
		{id: 's1', title: 'Что было хорошо?', color: '#52b788', boardId: 'b1'},
		{id: 's2', title: 'Что улучшить?', color: '#0096c7', boardId: 'b1'},
	],
};

let modalRoot: HTMLDivElement;
let putBodies: unknown[];

beforeEach(() => {
	modalRoot = document.createElement('div');
	modalRoot.id = 'modal-root';
	document.body.append(modalRoot);
	useToast.setState({toasts: []});

	putBodies = [];
	server.use(
		http.put('*/api/boards/:boardId/structure', async ({request}) => {
			putBodies.push(await request.json());
			return HttpResponse.json(board);
		}),
	);
});

afterEach(() => {
	modalRoot.remove();
	useToast.setState({toasts: []});
});

describe('EditBoard', () => {
	it('заполняет форму названием доски и секциями', () => {
		render(<EditBoard board={board} handleClose={() => {}} />);

		expect(screen.getByText('Настройки доски')).toBeInTheDocument();
		expect(screen.getByLabelText('Название доски')).toHaveValue('Ретро спринта 14');
		expect(screen.getByDisplayValue('Что было хорошо?')).toBeInTheDocument();
		expect(screen.getByDisplayValue('Что улучшить?')).toBeInTheDocument();
	});

	it('сохраняет переименование доски и секции', async () => {
		render(<EditBoard board={board} handleClose={() => {}} />);

		fireEvent.change(screen.getByLabelText('Название доски'), {target: {value: 'Ретро 14'}});
		fireEvent.change(screen.getByLabelText('Название секции «Что улучшить?»'), {
			target: {value: 'Экшены'},
		});
		fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));

		await waitFor(() => expect(putBodies).toHaveLength(1));
		expect(putBodies[0]).toEqual({
			title: 'Ретро 14',
			sections: [
				{id: 's1', title: 'Что было хорошо?', color: '#52b788'},
				{id: 's2', title: 'Экшены', color: '#0096c7'},
			],
		});
	});

	it('добавляет новую секцию и не даёт сохранить её с пустым названием', async () => {
		render(<EditBoard board={board} handleClose={() => {}} />);

		fireEvent.click(screen.getByRole('button', {name: 'Добавить секцию'}));
		expect(screen.getAllByLabelText('Название секции')).toHaveLength(1);

		fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));
		await waitFor(() => expect(putBodies).toHaveLength(0));

		fireEvent.change(screen.getAllByLabelText('Название секции')[0], {target: {value: 'Идеи'}});
		fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));

		await waitFor(() => expect(putBodies).toHaveLength(1));
		expect((putBodies[0] as {sections: {title: string}[]}).sections.map((s) => s.title)).toEqual([
			'Что было хорошо?',
			'Что улучшить?',
			'Идеи',
		]);
	});

	it('не отправляет доску с названием из пробелов', async () => {
		render(<EditBoard board={board} handleClose={() => {}} />);

		fireEvent.change(screen.getByLabelText('Название доски'), {target: {value: '   '}});
		fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));

		await waitFor(() =>
			expect(screen.getByLabelText('Название доски')).toHaveAttribute('aria-invalid', 'true'),
		);
		expect(putBodies).toHaveLength(0);
	});

	it('не отправляет доску с названием секции из пробелов', async () => {
		render(<EditBoard board={board} handleClose={() => {}} />);

		const sectionTitle = screen.getByLabelText('Название секции «Что улучшить?»');
		fireEvent.change(sectionTitle, {target: {value: '   '}});
		fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));

		await waitFor(() => expect(sectionTitle).toHaveAttribute('aria-invalid', 'true'));
		expect(putBodies).toHaveLength(0);
	});

	it('блокирует сохранение, пока идёт запрос', async () => {
		server.use(
			http.put('*/api/boards/:boardId/structure', async () => {
				await delay('infinite');
				return HttpResponse.json(board);
			}),
		);

		render(<EditBoard board={board} handleClose={() => {}} />);

		fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));

		await waitFor(() => expect(screen.getByRole('button', {name: 'Сохранить'})).toBeDisabled());
	});

	it('меняет цвет секции', async () => {
		render(<EditBoard board={board} handleClose={() => {}} />);

		fireEvent.click(screen.getByRole('button', {name: 'Цвет секции «Что было хорошо?»'}));
		fireEvent.click(screen.getByRole('button', {name: 'Цвет #ffc300'}));
		fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));

		await waitFor(() => expect(putBodies).toHaveLength(1));
		expect((putBodies[0] as {sections: {color: string}[]}).sections[0].color).toBe('#ffc300');
	});

	it('просит подтверждение при удалении существующей секции', async () => {
		render(<EditBoard board={board} handleClose={() => {}} />);

		fireEvent.click(screen.getByRole('button', {name: 'Удалить секцию «Что улучшить?»'}));
		fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));

		expect(await screen.findByText('Удаление секций')).toBeInTheDocument();
		// «?» в названии секции — обычный символ, в регэкспе его надо экранировать
		expect(screen.getByText(/«Что улучшить\?»/)).toBeInTheDocument();
		expect(putBodies).toHaveLength(0);

		fireEvent.click(screen.getByRole('button', {name: 'Сохранить и удалить'}));

		await waitFor(() => expect(putBodies).toHaveLength(1));
		expect((putBodies[0] as {sections: {id: string}[]}).sections.map((s) => s.id)).toEqual(['s1']);
	});

	it('«Отмена» на шаге удаления возвращает форму без запроса', async () => {
		render(<EditBoard board={board} handleClose={() => {}} />);

		fireEvent.click(screen.getByRole('button', {name: 'Удалить секцию «Что улучшить?»'}));
		fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));
		await screen.findByText('Удаление секций');
		fireEvent.click(screen.getByRole('button', {name: 'Отмена'}));

		expect(screen.queryByText('Удаление секций')).not.toBeInTheDocument();
		expect(screen.getByDisplayValue('Что улучшить?')).toBeInTheDocument();
		expect(putBodies).toHaveLength(0);
	});

	it('«Отмена» на шаге удаления сохраняет добавленные секции', async () => {
		render(<EditBoard board={board} handleClose={() => {}} />);

		fireEvent.click(screen.getByRole('button', {name: 'Добавить секцию'}));
		fireEvent.change(screen.getByLabelText('Название секции'), {target: {value: 'Идеи'}});
		fireEvent.click(screen.getByRole('button', {name: 'Удалить секцию «Что улучшить?»'}));
		fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));

		await screen.findByText('Удаление секций');
		fireEvent.click(screen.getByRole('button', {name: 'Отмена'}));

		expect(screen.getByDisplayValue('Что улучшить?')).toBeInTheDocument();
		expect(screen.getByDisplayValue('Идеи')).toBeInTheDocument();
		expect(putBodies).toHaveLength(0);
	});

	it('позволяет удалить все секции и предупреждает об этом', async () => {
		render(<EditBoard board={board} handleClose={() => {}} />);

		fireEvent.click(screen.getByRole('button', {name: 'Удалить секцию «Что было хорошо?»'}));
		fireEvent.click(screen.getByRole('button', {name: 'Удалить секцию «Что улучшить?»'}));
		fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));

		fireEvent.click(await screen.findByRole('button', {name: 'Сохранить и удалить'}));

		await waitFor(() => expect(putBodies).toHaveLength(1));
		expect((putBodies[0] as {sections: unknown[]}).sections).toEqual([]);
	});

	it('не закрывает окно и не теряет правки при ошибке', async () => {
		const handleClose = vi.fn();
		server.use(
			http.put('*/api/boards/:boardId/structure', () =>
				HttpResponse.json({message: 'boom'}, {status: 500}),
			),
		);

		render(<EditBoard board={board} handleClose={handleClose} />);

		fireEvent.change(screen.getByLabelText('Название доски'), {target: {value: 'Ретро 14'}});
		fireEvent.click(screen.getByRole('button', {name: 'Сохранить'}));

		await waitFor(() =>
			expect(useToast.getState().toasts).toEqual([
				expect.objectContaining({toastType: 'error', message: 'Не удалось сохранить доску'}),
			]),
		);
		expect(handleClose).not.toHaveBeenCalled();
		expect(screen.getByLabelText('Название доски')).toHaveValue('Ретро 14');
	});
});
