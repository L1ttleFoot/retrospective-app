import {create} from 'zustand';

type TemplatsStor = {
	selectedTemplate: string | null | undefined;
	setSelectedTemplate: (id: string | null) => void;
};

export const useTemplates = create<TemplatsStor>()((set) => ({
	selectedTemplate: undefined,
	setSelectedTemplate: (id) => set(() => ({selectedTemplate: id})),
}));
