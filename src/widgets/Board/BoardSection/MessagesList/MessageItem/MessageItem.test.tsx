import {act, cleanup, fireEvent, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HttpResponse, delay, http} from 'msw';
import type {ComponentProps} from 'react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

import {server} from '@/src/mocks/node';
import {useAuth} from '@/store/useAuth';
import {render} from '@/utils/testUtils';

import {MessageItem} from './MessageItem';

vi.mock('@floating-ui/react-dom', async (importOriginal) => ({
	...(await importOriginal<typeof import('@floating-ui/react-dom')>()),
	useFloating: () => ({
		refs: {setReference: () => {}, setFloating: () => {}},
		strategy: 'absolute',
		x: 0,
		y: 0,
	}),
}));

const OWNER_ID = 'owner-1';
const AUTHOR_ID = 'author-1';

type MessageItemProps = ComponentProps<typeof MessageItem>;

const baseProps: MessageItemProps = {
	id: 'msg-1',
	sectionId: 'sec-1',
	text: 'Привет',
	color: '#ffd700',
	pinnedAt: null,
	reactions: [],
	authorId: AUTHOR_ID,
	ownerId: OWNER_ID,
	ref: vi.fn(),
	onDragStart: vi.fn(),
	onPointerDown: vi.fn(),
};

const loginAs = (id: string) =>
	useAuth.setState({
		userData: {id, username: 'user', displayName: '', token: 'token', roles: [], isGuest: false},
		isAuth: true,
	});

const renderItem = async (overrides: Partial<MessageItemProps> = {}) => {
	let result!: ReturnType<typeof render>;
	await act(async () => {
		result = render(<MessageItem {...baseProps} {...overrides} />);
	});
	return result;
};

describe('MessageItem', () => {
	beforeEach(() => {
		useAuth.setState({userData: undefined, isAuth: false});
	});

	afterEach(() => {
		cleanup();
		useAuth.setState({userData: undefined, isAuth: false});
	});

	it('отображает текст сообщения', async () => {
		await renderItem();

		expect(screen.getByText('Привет')).toBeInTheDocument();
	});

	it('владелец доски видит все действия: перенос, закрепление, редактирование и удаление', async () => {
		loginAs(OWNER_ID);
		await renderItem();
		await screen.findByRole('button', {name: 'Реакции'});

		expect(screen.getAllByRole('button')).toHaveLength(5);
		expect(screen.getByRole('button', {name: 'Перетащить сообщение'})).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Редактировать сообщение'})).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Закрепить сообщение'})).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Удалить сообщение'})).toBeInTheDocument();
	});

	it('автор сообщения видит все действия, кроме закрепления', async () => {
		loginAs(AUTHOR_ID);
		await renderItem();
		await screen.findByRole('button', {name: 'Реакции'});

		expect(screen.getAllByRole('button')).toHaveLength(4);
		expect(screen.queryByRole('button', {name: 'Закрепить сообщение'})).not.toBeInTheDocument();
	});

	it('чужой авторизованный пользователь не видит панель действий, но видит пикер реакций', async () => {
		loginAs('stranger');
		await renderItem();

		expect(screen.queryByRole('button', {name: 'Редактировать сообщение'})).not.toBeInTheDocument();
		expect(await screen.findByRole('button', {name: 'Реакции'})).toBeInTheDocument();
	});

	it('пока список реакций загружается, не показывает пикер реакций', async () => {
		server.use(
			http.get('*/api/reactions', async () => {
				await delay('infinite');
				return HttpResponse.json([]);
			}),
		);
		loginAs('stranger');
		await renderItem();

		expect(screen.queryByRole('button', {name: 'Реакции'})).not.toBeInTheDocument();
	});

	it('гость (без userId) не видит ни действий, ни пикера реакций', async () => {
		await renderItem();

		expect(screen.queryByRole('button')).not.toBeInTheDocument();
	});

	it('временное сообщение (tempId) не даёт действий и реакций даже владельцу', async () => {
		loginAs(OWNER_ID);
		await renderItem({id: 'tempId'});

		expect(screen.queryByRole('button')).not.toBeInTheDocument();
	});

	it('показывает текущие реакции и количество, если оно больше одного', async () => {
		loginAs('stranger');
		await renderItem({
			reactions: [
				{name: 'thumbsUp', char: '👍', count: 3, isSelected: true},
				{name: 'fire', char: '🔥', count: 1, isSelected: false},
			],
		});

		expect(screen.getByText('👍')).toBeInTheDocument();
		expect(screen.getByText('3')).toBeInTheDocument();
		expect(screen.getByText('🔥')).toBeInTheDocument();
		expect(screen.queryByText('1')).not.toBeInTheDocument();
	});

	it('карточка становится draggable только при наведении на ручку', async () => {
		const user = userEvent.setup();
		loginAs(OWNER_ID);
		await renderItem();
		const wrapper = screen.getByText('Привет').closest('[draggable]');
		const gripButton = screen.getByRole('button', {name: 'Перетащить сообщение'});

		expect(wrapper).toHaveAttribute('draggable', 'false');

		await user.hover(gripButton);
		expect(wrapper).toHaveAttribute('draggable', 'true');

		await user.unhover(gripButton);
		expect(wrapper).toHaveAttribute('draggable', 'false');
	});

	it('гость не может перетаскивать карточку даже при наведении на кнопку', async () => {
		const user = userEvent.setup();
		loginAs('stranger');
		await renderItem();
		const wrapper = screen.getByText('Привет').closest('[draggable]');

		await user.hover(await screen.findByRole('button', {name: 'Реакции'}));

		expect(wrapper).toHaveAttribute('draggable', 'false');
	});

	it('перенос касанием начинается с ручки: нажатие на ручку вызывает onPointerDown', async () => {
		const onPointerDown = vi.fn();
		loginAs(OWNER_ID);
		await renderItem({onPointerDown});

		fireEvent.pointerDown(screen.getByRole('button', {name: 'Перетащить сообщение'}));

		expect(onPointerDown).toHaveBeenCalledTimes(1);
	});

	it('клик по карандашу переводит сообщение в режим редактирования с текстом', async () => {
		const user = userEvent.setup();
		loginAs(OWNER_ID);
		await renderItem();

		await user.click(screen.getByRole('button', {name: 'Редактировать сообщение'}));

		expect(screen.getByRole('textbox')).toHaveValue('Привет');
		expect(screen.queryByRole('button', {name: 'Редактировать сообщение'})).not.toBeInTheDocument();
	});

	it('в режиме редактирования карточка не оставляет место под панель действий', async () => {
		const user = userEvent.setup();
		loginAs(OWNER_ID);
		await renderItem();

		await user.click(screen.getByRole('button', {name: 'Редактировать сообщение'}));

		const card = screen.getByRole('textbox').parentElement as HTMLElement;
		expect(getComputedStyle(card).paddingRight).toBe('10px');
	});

	it('в обычном режиме карточка оставляет место под панель действий', async () => {
		loginAs(OWNER_ID);
		await renderItem();

		const card = screen.getByText('Привет').parentElement as HTMLElement;

		expect(getComputedStyle(card).paddingRight).toBe('40px');
		expect(getComputedStyle(card).paddingLeft).toBe('10px');
	});

	it('кнопки панели видны без наведения: они не скрыты прозрачностью и панель имеет размер пилюли', async () => {
		loginAs(OWNER_ID);
		await renderItem();

		const actionNames = [
			'Перетащить сообщение',
			'Редактировать сообщение',
			'Закрепить сообщение',
			'Удалить сообщение',
		];
		const buttons = actionNames.map((name) => screen.getByRole('button', {name}));
		const grip = screen.getByRole('button', {name: 'Перетащить сообщение'});
		const area = grip.parentElement?.parentElement as HTMLElement;

		expect(buttons).toHaveLength(4);
		buttons.forEach((button) => {
			expect(getComputedStyle(button).opacity).toBe('1');
		});
		expect(getComputedStyle(area).width).toBe('32px');
		expect(getComputedStyle(area).borderRadius).toBe('8px');
	});

	it('между «Редактировать» и «Удалить» есть разделитель', async () => {
		loginAs(OWNER_ID);
		await renderItem();

		const edit = screen.getByRole('button', {name: 'Редактировать сообщение'});
		const remove = screen.getByRole('button', {name: 'Удалить сообщение'});
		const separator = screen.getByTestId('actions-separator');

		expect(edit.compareDocumentPosition(separator) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(
			separator.compareDocumentPosition(remove) & Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
		expect(separator).toHaveAttribute('aria-hidden', 'true');
		expect(getComputedStyle(separator).width).toBe('16px');
		expect(getComputedStyle(separator).height).toBe('1px');
	});

	it('Enter без изменений текста возвращает в режим просмотра', async () => {
		const user = userEvent.setup();
		loginAs(OWNER_ID);
		await renderItem();
		await user.click(screen.getByRole('button', {name: 'Редактировать сообщение'}));

		await user.keyboard('{Enter}');

		expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
		expect(screen.getByText('Привет')).toBeInTheDocument();
	});

	it('не-владелец-автор на заблокированной доске видит панель действий с disabled-кнопками', async () => {
		loginAs(AUTHOR_ID);
		await renderItem({isLocked: true});

		expect(screen.getByRole('button', {name: 'Перетащить сообщение'})).toBeDisabled();
		expect(screen.getByRole('button', {name: 'Редактировать сообщение'})).toBeDisabled();
		expect(screen.getByRole('button', {name: 'Удалить сообщение'})).toBeDisabled();
		expect(screen.queryByRole('button', {name: 'Закрепить сообщение'})).not.toBeInTheDocument();
		expect(await screen.findByRole('button', {name: 'Реакции'})).toBeEnabled();
	});

	it('не-автор на заблокированной доске не видит панель действий', async () => {
		loginAs('other-user');
		await renderItem({isLocked: true});

		expect(screen.queryByRole('button', {name: 'Перетащить сообщение'})).not.toBeInTheDocument();
		expect(screen.queryByRole('button', {name: 'Редактировать сообщение'})).not.toBeInTheDocument();
		expect(screen.queryByRole('button', {name: 'Удалить сообщение'})).not.toBeInTheDocument();
		expect(await screen.findByRole('button', {name: 'Реакции'})).toBeInTheDocument();
	});

	it('на заблокированной доске сообщение не перетаскивается', async () => {
		const onPointerDown = vi.fn();
		loginAs(AUTHOR_ID);
		await renderItem({isLocked: true, onPointerDown});

		const handle = screen.getByRole('button', {name: 'Перетащить сообщение'});
		fireEvent.mouseEnter(handle);
		fireEvent.pointerDown(handle);

		expect(screen.getByText('Привет').closest('[draggable]')).toHaveAttribute('draggable', 'false');
		expect(onPointerDown).not.toHaveBeenCalled();
	});

	it('владелец на заблокированной доске сохраняет панель действий', async () => {
		loginAs(OWNER_ID);
		await renderItem({isLocked: true});

		expect(screen.getByRole('button', {name: 'Перетащить сообщение'})).toBeEnabled();
		expect(screen.getByRole('button', {name: 'Редактировать сообщение'})).toBeEnabled();
		expect(screen.getByRole('button', {name: 'Закрепить сообщение'})).toBeEnabled();
		expect(screen.getByRole('button', {name: 'Удалить сообщение'})).toBeEnabled();
	});
});
