import type {QueryClient} from '@tanstack/react-query';

import {Message, Section} from './BoardSection.types';

export type MessagesData = {messages: Message[]};

export const messagesKey = (sectionId: Section['id']) => ['messages', sectionId];

export const updateMessages = (
	queryClient: QueryClient,
	sectionId: Section['id'],
	update: (messages: Message[]) => Message[],
) => {
	const previousData = queryClient.getQueryData<MessagesData>(messagesKey(sectionId));

	queryClient.setQueryData<MessagesData>(messagesKey(sectionId), {
		messages: update(previousData?.messages ?? []),
	});

	return previousData;
};

export const restoreMessages = (
	queryClient: QueryClient,
	sectionId: Section['id'],
	previousData: MessagesData | undefined,
) => {
	if (previousData) queryClient.setQueryData(messagesKey(sectionId), previousData);
};
