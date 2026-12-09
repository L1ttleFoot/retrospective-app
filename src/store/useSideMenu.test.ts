import {beforeEach, describe, expect, it} from 'vitest';

import {useSideMenu} from './useSideMenu';

const STORAGE_KEY = 'side-menu-storage';
const initialState = useSideMenu.getState();

const readStored = () => {
	const raw = localStorage.getItem(STORAGE_KEY);
	return raw ? JSON.parse(raw) : null;
};

describe('useSideMenu store', () => {
	beforeEach(() => {
		localStorage.clear();
		useSideMenu.setState(initialState, true);
	});

	it('по умолчанию свёрнута', () => {
		expect(useSideMenu.getState().collapsed).toBe(true);
	});

	it('setCollapsed записывает состояние в localStorage', () => {
		useSideMenu.getState().setCollapsed(false);

		expect(useSideMenu.getState().collapsed).toBe(false);
		expect(readStored()).toMatchObject({state: {collapsed: false}});
	});

	it('rehydrate подхватывает состояние из localStorage', async () => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify({state: {collapsed: false}, version: 0}));

		await useSideMenu.persist.rehydrate();

		expect(useSideMenu.getState().collapsed).toBe(false);
	});
});
