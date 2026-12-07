import {BASE_URL} from '@/consts/api';
import api from '@/src/api/axios';

import {Section} from '../Board/BoardSection/BoardSection.types';
import {Template, TemplateSection} from './AddSections.types';
import {SectionsForm} from './CreateSections/CreateSections';

export type createSectionsResponse = {boardTitle: string; sections: Section[]};

export const createSections = async ({sections}: SectionsForm) => {
	const response = await api.post<createSectionsResponse>(
		`${BASE_URL}/api/sections`,
		{sections},
		{withCredentials: true},
	);

	return response.data;
};

type createTemplatesRequest = {
	title: Template['title'];
	sections: Pick<TemplateSection, 'title' | 'color'>[];
};

export const createTemplate = async (data: createTemplatesRequest): Promise<Template> => {
	const response = await api.post(`${BASE_URL}/api/templates`, data, {withCredentials: true});
	return response.data;
};

type getTemplatesResponse = {templates: Template[]};

export const getTemplates = async () => {
	const response = await api.get<getTemplatesResponse>(`${BASE_URL}/api/templates`, {
		withCredentials: true,
	});
	return response.data;
};

export const deleteTemplate = async (id: Template['id']) => {
	await api.delete(`${BASE_URL}/api/templates/${id}`, {withCredentials: true});
};
