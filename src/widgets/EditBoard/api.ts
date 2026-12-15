import api from '@/src/api/axios';

import {TBoard} from '../Board/api';

export type BoardStructureSection = {id?: string; title: string; color: string};

export type UpdateBoardStructureArgs = {
	boardId: string;
	title: string;
	sections: BoardStructureSection[];
};

export const updateBoardStructure = async ({
	boardId,
	title,
	sections,
}: UpdateBoardStructureArgs): Promise<TBoard> => {
	const response = await api.put(`/api/boards/${boardId}/structure`, {title, sections});

	return response.data;
};
