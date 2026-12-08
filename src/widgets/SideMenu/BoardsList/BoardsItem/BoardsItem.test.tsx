import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {beforeAll, describe, expect, it, vi} from 'vitest';

import {Board} from '@/src/widgets/Board/Board.types';
import {render} from '@/utils/testUtils';

import {BoardsItem} from './BoardsItem';

const board: Board = {
	id: 'cmmaik6tx000004l4j2k6fw7p',
	title: 'My test board',
	ownerId: 'owner',
	createdAt: new Date(2026, 2, 3),
};

const renderItem = (collapsed: boolean) =>
	render(<BoardsItem item={board} setCurrent={vi.fn()} style={{}} collapsed={collapsed} />);

beforeAll(() => {
	const root = document.createElement('div');

	root.id = 'modal-root';
	document.body.append(root);
});

describe('BoardsItem collapsed', () => {
	it('показывает инициалы вместо названия, даты и кнопок', () => {
		renderItem(true);

		expect(screen.getByText('MT')).toBeInTheDocument();
		expect(screen.queryByText('My test board')).not.toBeInTheDocument();
		expect(screen.queryByRole('button')).not.toBeInTheDocument();
	});

	it('после наведения показывает тултип с названием и датой', async () => {
		const user = userEvent.setup();

		renderItem(true);
		await user.hover(screen.getByText('MT'));

		const tooltip = await screen.findByRole('tooltip');

		expect(tooltip).toHaveTextContent('My test board • 03-03-2026');
	});
});

describe('BoardsItem expanded', () => {
	it('показывает название, дату и кнопки действий', () => {
		renderItem(false);

		expect(screen.getByText('My test board')).toBeInTheDocument();
		expect(screen.getByText('03-03-2026')).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Копировать ссылку'})).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Удалить доску'})).toBeInTheDocument();
	});
});
