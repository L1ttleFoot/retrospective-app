import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, it} from 'vitest';

import {render} from '@/utils/testUtils';

import {BoardsList} from './BoardsList';

afterEach(() => {
	window.history.pushState({}, '', '/');
});

describe('Boards list', () => {
	it('should render boards list', async () => {
		render(<BoardsList />);

		const firstItem = await screen.findByText(/My test board/i);
		const secondItem = await screen.findByText(/123/i);

		expect(firstItem).toBeInTheDocument();
		expect(secondItem).toBeInTheDocument();
	});

	it('обёрнут в навигацию «Доски»', async () => {
		render(<BoardsList />);

		const nav = screen.getByRole('navigation', {name: 'Доски'});

		expect(await screen.findByText(/My test board/i)).toBeInTheDocument();
		expect(nav).toContainElement(screen.getByRole('button', {name: 'My test board'}));
	});

	it('меняет URL при клике на элемент списка', async () => {
		const user = userEvent.setup();
		render(<BoardsList />);

		const item = await screen.findByRole('button', {name: 'My test board'});

		await user.click(item);

		expect(window.location.search).toContain('id=cmmaik6tx000004l4j2k6fw7p');
	});

	it('открывает доску с клавиатуры по Enter', async () => {
		const user = userEvent.setup();
		render(<BoardsList />);

		const item = await screen.findByRole('button', {name: 'My test board'});

		item.focus();
		await user.keyboard('{Enter}');

		expect(window.location.search).toContain('id=cmmaik6tx000004l4j2k6fw7p');
	});
});
