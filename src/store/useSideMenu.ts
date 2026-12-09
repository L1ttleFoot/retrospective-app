import {create} from 'zustand';
import {persist} from 'zustand/middleware';

type SideMenuStore = {collapsed: boolean; setCollapsed: (collapsed: boolean) => void};

export const useSideMenu = create<SideMenuStore>()(
	persist((set) => ({collapsed: true, setCollapsed: (collapsed) => set(() => ({collapsed}))}), {
		name: 'side-menu-storage',
	}),
);
