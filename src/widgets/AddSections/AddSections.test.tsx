import {HttpResponse, http} from 'msw';
import {beforeEach, describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';
import {useTemplates} from '@/store/useTemplates';
import {fireEvent, render, screen, waitFor} from '@/utils/testUtils';

import {AddSections} from './AddSections';

const mockTemplates = {
	templates: [
		{
			id: 'tpl-1',
			title: 'Спринт-ретро',
			sections: [
				{id: 's1', title: 'Успехи спринта', color: '#52b788'},
				{id: 's2', title: 'Блокеры', color: '#e85d04'},
			],
		},
	],
};

describe('AddSections (один столбец)', () => {
	beforeEach(() => {
		useTemplates.setState({selectedTemplate: null});
		server.use(http.get('*/api/templates', () => HttpResponse.json(mockTemplates)));
	});

	it('отображает динамические секции шаблона в выпадающем списке и закрывает его при выборе', async () => {
		render(<AddSections handleClose={() => {}} />);

		const trigger = screen.getByText('Выберите шаблон');
		fireEvent.click(trigger);

		expect(await screen.findByText('Спринт-ретро')).toBeInTheDocument();
		expect(screen.getByText('Успехи спринта')).toBeInTheDocument();
		expect(screen.getByText('Блокеры')).toBeInTheDocument();

		fireEvent.click(screen.getByText('Спринт-ретро'));

		await waitFor(() => {
			expect(screen.queryByText('Успехи спринта')).not.toBeInTheDocument();
		});
		expect(screen.getByText('Спринт-ретро')).toBeInTheDocument();
		expect(screen.getByDisplayValue('Успехи спринта')).toBeInTheDocument();
		expect(screen.getByDisplayValue('Блокеры')).toBeInTheDocument();
	});

	it('показывает плейсхолдер "Нет сохраненных шаблонов", если список шаблонов пуст', async () => {
		server.use(http.get('*/api/templates', () => HttpResponse.json({templates: []})));

		render(<AddSections handleClose={() => {}} />);

		fireEvent.click(screen.getByText('Выберите шаблон'));

		expect(await screen.findByText('Нет сохраненных шаблонов')).toBeInTheDocument();
	});

	it('раскрывает инлайн-форму сохранения шаблона по клику и отправляет POST /api/templates', async () => {
		let postedBody: unknown = null;
		server.use(
			http.post('*/api/templates', async ({request}) => {
				postedBody = await request.json();
				return HttpResponse.json(
					{
						id: 'tpl-new',
						title: 'Мой шаблон',
						sections: [
							{id: 'tpl-new-s1', title: 'Что было хорошо?', color: '#52b788'},
							{id: 'tpl-new-s2', title: 'Что было плохо?', color: '#e85d04'},
						],
					},
					{status: 201},
				);
			}),
		);

		render(<AddSections handleClose={() => {}} />);

		expect(screen.queryByText(/тут кароч будет/i)).not.toBeInTheDocument();
		expect(screen.queryByPlaceholderText('Название шаблона')).not.toBeInTheDocument();

		fireEvent.click(screen.getByText('Сохранить как шаблон'));

		const titleInput = screen.getByPlaceholderText('Название шаблона');
		const saveBtn = screen.getByRole('button', {name: 'Сохранить'});

		// Пустое название не должно отправлять запрос
		fireEvent.click(saveBtn);
		await waitFor(() => {
			expect(postedBody).toBeNull();
		});

		fireEvent.change(titleInput, {target: {value: 'Мой шаблон'}});
		fireEvent.click(saveBtn);

		await waitFor(() => {
			expect(postedBody).toEqual({
				title: 'Мой шаблон',
				sections: [
					{title: 'Что было хорошо?', color: '#52b788'},
					{title: 'Что было плохо?', color: '#e85d04'},
				],
			});
		});

		await waitFor(() => {
			expect(screen.queryByPlaceholderText('Название шаблона')).not.toBeInTheDocument();
		});
	});

	it('кнопка закрытия инлайн-формы сохранения шаблона сворачивает её без сабмита основной формы', () => {
		let closed = false;
		render(
			<AddSections
				handleClose={() => {
					closed = true;
				}}
			/>,
		);

		fireEvent.click(screen.getByText('Сохранить как шаблон'));
		expect(screen.getByPlaceholderText('Название шаблона')).toBeInTheDocument();

		const cancelBtn = screen.getByLabelText('Отменить сохранение шаблона');
		fireEvent.click(cancelBtn);

		expect(screen.queryByPlaceholderText('Название шаблона')).not.toBeInTheDocument();
		expect(closed).toBe(false);
	});
});
