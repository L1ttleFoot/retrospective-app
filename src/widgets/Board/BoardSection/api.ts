import api from '@/src/api/axios';
import {Reaction} from '@/src/shared/types/models';

import {Message, Section} from './BoardSection.types';

type createMessageProps = {text: Message['text']; sectionId: Message['sectionId']};

export type updateMessageProps = {
	messageId: Message['id'];
	dto: Partial<Message>;
	sourceSectionId?: Section['id'];
};

type deleteMessageProps = {messageId: Message['id']};

type pinMessageProps = {messageId: Message['id']};

type unpinMessageProps = {messageId: Message['id']};

type handleReactionProps = {messageId: Message['id']; reaction: Reaction};

type reactionResponse = Reaction & {id: number};

export const createMessage = async ({text, sectionId}: createMessageProps): Promise<Message> => {
	//await ensureSession();

	const response = await api.post(`/api/messages`, {text, sectionId}, {withCredentials: true});

	return response.data;
};

export const getMessages = async (sectionId: Section['id']): Promise<{messages: Message[]}> => {
	const response = await api.get(`/api/sections/${sectionId}/messages`);

	return response.data;
};

export const getReactions = async (): Promise<Reaction[]> => {
	const response = await api.get<{reactions: reactionResponse[]}>('/api/reactions');

	return response.data.reactions;
};

export const updateMessage = async ({messageId, dto}: updateMessageProps): Promise<Message[]> => {
	const response = await api.patch(`/api/messages/${messageId}`, dto);

	return response.data;
};

export const deleteMessage = async ({messageId}: deleteMessageProps) => {
	const response = await api.delete(`/api/messages/${messageId}`);

	return response.data;
};

export const handleReaction = async ({messageId, reaction}: handleReactionProps) => {
	await api.post(`/api/messages/${messageId}/reaction`, {reaction: reaction.name});
};

export const pinMessage = async ({messageId}: pinMessageProps) => {
	await api.post(`/api/messages/${messageId}/pin`);
};

export const unpinMessage = async ({messageId}: unpinMessageProps) => {
	const response = await api.post(`/api/messages/${messageId}/unpin`);

	return response.data;
};
