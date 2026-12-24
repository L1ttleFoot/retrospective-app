import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, beforeAll, beforeEach, describe, expect, it, vi} from 'vitest';

import {Board} from '@/src/widgets/Board/Board.types';
import {useToast} from '@/store/useToasts';
import {render} from '@/utils/testUtils';

import {BoardsItem} from './BoardsItem';

const board: Board = {
	id: 'cmmaik6tx000004l4j2k6fw7p',
	title: 'My test board',
	ownerId: 'owner',
	createdAt: new Date(2026, 2, 3),
};

const renderItem = (collapsed: boolean, setCurrent = vi.fn()) =>
	render(<BoardsItem item={board} index={0} setCurrent={setCurrent} collapsed={collapsed} />);

beforeAll(() => {
	const root = document.createElement('div');

	root.id = 'modal-root';
	document.body.append(root);
});

afterEach(() => {
	window.history.pushState({}, '', '/');
});

describe('BoardsItem collapsed', () => {
	it('показывает инициалы вместо названия, даты и кнопок', () => {
		renderItem(true);

		expect(screen.getByText('MT')).toBeInTheDocument();
		expect(screen.queryByText('My test board')).not.toBeInTheDocument();
		expect(screen.queryByRole('button', {name: 'Копировать ссылку'})).not.toBeInTheDocument();
		expect(screen.queryByRole('button', {name: 'Удалить доску'})).not.toBeInTheDocument();
	});

	it('озвучивается названием доски и открывается с клавиатуры', async () => {
		const user = userEvent.setup();
		const setCurrent = vi.fn();

		renderItem(true, setCurrent);

		const tile = screen.getByRole('button', {name: 'My test board'});

		tile.focus();
		await user.keyboard('{Enter}');

		expect(setCurrent).toHaveBeenCalledTimes(1);
	});

	it('после наведения показывает тултип с названием и датой', async () => {
		const user = userEvent.setup();

		renderItem(true);
		await user.hover(screen.getByText('MT'));

		const tooltip = await screen.findByRole('tooltip');

		expect(tooltip).toHaveTextContent('My test board • 03-03-2026');
	});

	it('показывает тултип при фокусе на кнопку и скрывает при потере фокуса', async () => {
		const user = userEvent.setup();

		renderItem(true);
		await user.tab();

		expect(await screen.findByRole('tooltip')).toHaveTextContent('My test board');

		await user.tab();

		expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
	});

	it('скрывает тултип после клика по плитке', async () => {
		const user = userEvent.setup();

		renderItem(true);
		await user.hover(screen.getByText('MT'));
		await user.click(screen.getByRole('button', {name: 'My test board'}));

		expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
	});

	it('помечает текущую доску aria-current', () => {
		window.history.pushState({}, '', '/?id=cmmaik6tx000004l4j2k6fw7p');
		renderItem(true);

		expect(screen.getByRole('button', {name: 'My test board'})).toHaveAttribute(
			'aria-current',
			'page',
		);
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

	it('открывает доску кликом и с клавиатуры', async () => {
		const user = userEvent.setup();
		const setCurrent = vi.fn();

		renderItem(false, setCurrent);

		const button = screen.getByRole('button', {name: 'My test board'});

		await user.click(button);
		expect(setCurrent).toHaveBeenCalledTimes(1);

		button.focus();
		await user.keyboard('{Enter}');
		expect(setCurrent).toHaveBeenCalledTimes(2);
	});

	it('держит кнопки действий вне кнопки доски', () => {
		renderItem(false);

		const boardButton = screen.getByRole('button', {name: 'My test board'});
		const copyButton = screen.getByRole('button', {name: 'Копировать ссылку'});
		const deleteButton = screen.getByRole('button', {name: 'Удалить доску'});

		expect(boardButton).not.toContainElement(copyButton);
		expect(boardButton).not.toContainElement(deleteButton);
	});

	it('переносит отступы карточки на кнопку доски', () => {
		renderItem(false);

		const boardButton = screen.getByRole('button', {name: 'My test board'});
		const card = boardButton.parentElement;

		expect(card).not.toBeNull();
		if (!card) return;

		const buttonStyle = getComputedStyle(boardButton);
		const cardStyle = getComputedStyle(card);

		expect(buttonStyle.paddingTop).toBe('10px');
		expect(buttonStyle.paddingLeft).toBe('10px');
		expect(buttonStyle.paddingBottom).toBe('10px');
		expect(buttonStyle.paddingRight).toBe('0px');
		expect(buttonStyle.cursor).toBe('pointer');
		expect(cardStyle.paddingTop).toBe('0px');
		expect(cardStyle.paddingLeft).toBe('0px');
		expect(cardStyle.paddingBottom).toBe('0px');
		expect(cardStyle.paddingRight).toBe('10px');
		expect(cardStyle.cursor).toBe('auto');
	});

	it('не добавляет отступы кнопке доски в свёрнутой карточке', () => {
		renderItem(true);

		const boardButton = screen.getByRole('button', {name: 'My test board'});
		const card = boardButton.parentElement;

		expect(card).not.toBeNull();
		if (!card) return;

		const buttonStyle = getComputedStyle(boardButton);
		const cardStyle = getComputedStyle(card);

		expect(buttonStyle.padding).toBe('0px');
		expect(cardStyle.padding).toBe('0px');
	});

	it('помечает текущую доску aria-current и не помечает остальные', () => {
		const {unmount} = renderItem(false);

		expect(screen.getByRole('button', {name: 'My test board'})).not.toHaveAttribute('aria-current');
		unmount();

		window.history.pushState({}, '', '/?id=cmmaik6tx000004l4j2k6fw7p');
		renderItem(false);

		expect(screen.getByRole('button', {name: 'My test board'})).toHaveAttribute(
			'aria-current',
			'page',
		);
	});

	it('не показывает тултип при наведении', async () => {
		const user = userEvent.setup();

		renderItem(false);
		await user.hover(screen.getByText('My test board'));

		expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
	});
});

describe('BoardsItem copy link', () => {
	const setClipboard = (writeText: ReturnType<typeof vi.fn>) => {
		Object.defineProperty(navigator, 'clipboard', {value: {writeText}, configurable: true});
	};

	beforeEach(() => {
		useToast.setState({toasts: []});
	});

	afterEach(() => {
		useToast.setState({toasts: []});
		Reflect.deleteProperty(navigator, 'clipboard');
		vi.restoreAllMocks();
	});

	it('показывает тост при успешном копировании ссылки', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		const user = userEvent.setup();
		setClipboard(writeText);
		renderItem(false);

		await user.click(screen.getByRole('button', {name: 'Копировать ссылку'}));

		expect(writeText).toHaveBeenCalledTimes(1);
		expect(useToast.getState().toasts).toEqual([
			expect.objectContaining({message: 'Ссылка скопирована', toastType: 'success'}),
		]);
	});

	it('не показывает тост при ошибке копирования', async () => {
		const writeText = vi.fn().mockRejectedValue(new Error('denied'));
		const user = userEvent.setup();
		vi.spyOn(console, 'error').mockImplementation(() => {});
		setClipboard(writeText);
		renderItem(false);

		await user.click(screen.getByRole('button', {name: 'Копировать ссылку'}));

		expect(writeText).toHaveBeenCalledTimes(1);
		expect(useToast.getState().toasts).toHaveLength(0);
	});
});
