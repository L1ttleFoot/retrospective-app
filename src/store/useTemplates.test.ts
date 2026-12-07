import {beforeEach, describe, expect, it} from 'vitest';

import {useTemplates} from './useTemplates';

const initialState = useTemplates.getState();

describe('useTemplates store', () => {
	beforeEach(() => {
		useTemplates.setState(initialState, true);
	});

	it('имеет selectedTemplate = undefined по умолчанию', () => {
		expect(useTemplates.getState().selectedTemplate).toBeUndefined();
	});

	it('setSelectedTemplate устанавливает id шаблона', () => {
		useTemplates.getState().setSelectedTemplate('tpl-1');

		expect(useTemplates.getState().selectedTemplate).toBe('tpl-1');
	});

	it('setSelectedTemplate перезаписывает предыдущий выбор', () => {
		useTemplates.getState().setSelectedTemplate('tpl-1');
		useTemplates.getState().setSelectedTemplate('tpl-2');

		expect(useTemplates.getState().selectedTemplate).toBe('tpl-2');
	});

	it('сброс selectedTemplate в undefined через setState', () => {
		useTemplates.getState().setSelectedTemplate('tpl-1');
		useTemplates.setState({selectedTemplate: undefined});

		expect(useTemplates.getState().selectedTemplate).toBeUndefined();
	});
});
