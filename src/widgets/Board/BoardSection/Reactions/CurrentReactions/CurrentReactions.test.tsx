import {QueryClient, useQueryClient} from '@tanstack/react-query';
import {screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HttpResponse, http} from 'msw';
import {useState} from 'react';
import {beforeEach, describe, expect, it} from 'vitest';

import {server} from '@/src/mocks/node';
import {render} from '@/utils/testUtils';

import {Message, UserReaction} from '../../BoardSection.types';
import {CurrentReactions} from './CurrentReactions';

const MESSAGE_ID = 'msg-1';
const SECTION_ID = 'sec-1';

let queryClient: QueryClient;

const CacheSeed = ({messages}: {messages: Message[]}) => {
	queryClient = useQueryClient();
	useState(() => queryClient.setQueryData(['messages', SECTION_ID], {messages}));
	return null;
};

const makeMessage = (reactions: UserReaction[]): Message => ({
	id: MESSAGE_ID,
	sectionId: SECTION_ID,
	text: 'Текст',
	createdAt: new Date(),
	updatedAt: new Date(),
	pinnedAt: null,
	color: '#ffffff',
	reactions,
	authorId: 'author',
});

const renderReactions = (reactions: UserReaction[]) =>
	render(
		<>
			<CacheSeed messages={[makeMessage(reactions)]} />
			<CurrentReactions
				messageId={MESSAGE_ID}
				sectionId={SECTION_ID}
				reactions={reactions}
				color="#ffd700"
			/>
		</>,
	);

describe('CurrentReactions', () => {
	let requests: {messageId: string; body: unknown}[];

	beforeEach(() => {
		requests = [];
		server.use(
			http.post('*/api/messages/:messageId/reaction', async ({request, params}) => {
				requests.push({messageId: String(params.messageId), body: await request.json()});
				return HttpResponse.json({});
			}),
		);
	});

	it('отображает реакции кнопками с aria-pressed и счётчиком в имени', () => {
		renderReactions([
			{name: 'thumbsUp', char: '👍', count: 3, isSelected: true},
			{name: 'fire', char: '🔥', count: 1, isSelected: false},
		]);

		const selected = screen.getByRole('button', {name: 'thumbsUp, 3'});
		const unselected = screen.getByRole('button', {name: 'fire'});

		expect(selected).toHaveAttribute('type', 'button');
		expect(selected).toHaveAttribute('aria-pressed', 'true');
		expect(unselected).toHaveAttribute('type', 'button');
		expect(unselected).toHaveAttribute('aria-pressed', 'false');
	});

	it('клик по кнопке реакции отправляет мутацию', async () => {
		const user = userEvent.setup();
		renderReactions([{name: 'fire', char: '🔥', count: 1, isSelected: false}]);

		await user.click(screen.getByRole('button', {name: 'fire'}));

		await waitFor(() => expect(requests).toHaveLength(1));
		expect(requests[0]).toEqual({messageId: MESSAGE_ID, body: {reaction: 'fire'}});
	});

	it('Enter на сфокусированной кнопке реакции отправляет мутацию', async () => {
		const user = userEvent.setup();
		renderReactions([{name: 'thumbsUp', char: '👍', count: 1, isSelected: false}]);

		await user.tab();
		const button = screen.getByRole('button', {name: 'thumbsUp'});
		expect(button).toHaveFocus();

		await user.keyboard('{Enter}');

		await waitFor(() => expect(requests).toHaveLength(1));
		expect(requests[0]).toEqual({messageId: MESSAGE_ID, body: {reaction: 'thumbsUp'}});
	});
});
