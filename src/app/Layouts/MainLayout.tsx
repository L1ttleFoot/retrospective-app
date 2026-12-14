import {Outlet} from 'react-router-dom';

import {AppBar} from '@/src/widgets/AppBar';

import * as style from './MainLayout.css';

export const MainLayout = () => {
	return (
		<div className={style.wrapper}>
			<AppBar />
			<Outlet />
		</div>
	);
};
