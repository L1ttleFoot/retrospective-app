import {useQueryClient} from '@tanstack/react-query';
import {useEffect} from 'react';

import {BASE_URL} from '@/consts/api';

type EventPayload = {sectionId?: string; fromSectionId?: string; boardId?: string};

type EventContext = {payload: EventPayload; boardId: string};

const BOARD_EVENTS: Record<string, (ctx: EventContext) => unknown[][]> = {
	'message.created': ({payload}) => [['messages', payload.sectionId]],
	'message.deleted': ({payload}) => [['messages', payload.sectionId]],
	'message.updated': ({payload}) => [['messages', payload.sectionId]],
	'message.moved': ({payload}) => [
		['messages', payload.sectionId],
		['messages', payload.fromSectionId],
	],
	'reaction.setted': ({payload}) => [['messages', payload.sectionId]],
	'board.updated': ({boardId}) => [['board', boardId]],
};

export const useBoardEvents = (boardId: string | null | undefined) => {
	const queryClient = useQueryClient();

	useEffect(() => {
		if (!boardId) return;

		const eventSource = new EventSource(`${BASE_URL}/api/events/boards/${boardId}`);

		for (const [name, getKeys] of Object.entries(BOARD_EVENTS)) {
			eventSource.addEventListener(name, (event) => {
				const payload: EventPayload = JSON.parse(event.data);

				for (const queryKey of getKeys({payload, boardId})) {
					queryClient.invalidateQueries({queryKey});
				}
			});
		}

		return () => eventSource.close();
	}, [queryClient, boardId]);
};
