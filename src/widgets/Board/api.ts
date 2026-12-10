import api from '@/src/api/axios';

import {Section} from './BoardSection/BoardSection.types';

export type TBoard = {
	id: string;
	title: string;
	ownerId: string;
	createdAt: string;
	isLocked: boolean;
	sections: Section[];
};

export const getBoard = async (boardId: string): Promise<TBoard> => {
	const response = await api.get(`/api/boards/${boardId}`);

	return response.data;
};

export const lockBoard = async (boardId: string) => {
	await api.post(`/api/boards/${boardId}/lock`);
};

export const unlockBoard = async (boardId: string) => {
	await api.post(`/api/boards/${boardId}/unlock`);
};
