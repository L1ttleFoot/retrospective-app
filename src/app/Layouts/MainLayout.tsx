import {Outlet} from 'react-router-dom';

import * as style from './MainLayout.css';

export const MainLayout = () => {
	return (
		<div className={style.wrapper}>
			<Outlet />
		</div>
	);
};
