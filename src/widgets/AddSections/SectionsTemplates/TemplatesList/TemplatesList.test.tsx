import {HttpResponse, http} from 'msw';
import {describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';
import {fireEvent, render, screen, waitFor} from '@/utils/testUtils';

import {TemplatesList} from './TemplatesList';

const mockTemplates = {
	templates: [
		{
			id: 'tpl-1',
			title: 'Спринт-ретро',
			sections: [{id: 's1', title: 'Успехи спринта', color: '#52b788'}],
		},
	],
};

describe('TemplatesList', () => {
	it('закрывает список при mousedown вне списка, даже если предок останавливает всплытие', async () => {
		server.use(http.get('*/api/templates', () => HttpResponse.json(mockTemplates)));

		render(
			<div onMouseDown={(e) => e.stopPropagation()}>
				<span>Заголовок модалки</span>
				<TemplatesList />
			</div>,
		);

		fireEvent.click(screen.getByText('Выберите шаблон'));
		expect(await screen.findByText('Спринт-ретро')).toBeInTheDocument();

		fireEvent.mouseDown(screen.getByText('Заголовок модалки'));

		await waitFor(() => {
			expect(screen.queryByText('Спринт-ретро')).not.toBeInTheDocument();
		});
	});

	it('повторный клик по триггеру закрывает список', async () => {
		server.use(http.get('*/api/templates', () => HttpResponse.json(mockTemplates)));

		render(<TemplatesList />);

		const trigger = screen.getByText('Выберите шаблон');
		fireEvent.click(trigger);
		expect(await screen.findByText('Спринт-ретро')).toBeInTheDocument();

		fireEvent.mouseDown(trigger);
		fireEvent.click(trigger);

		await waitFor(() => {
			expect(screen.queryByText('Спринт-ретро')).not.toBeInTheDocument();
		});
	});
});
