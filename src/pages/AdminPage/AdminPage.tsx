import {AdminDashboard} from '@/src/widgets/AdminDashboard';
import {AppBar} from '@/src/widgets/AppBar';

import * as style from './AdminPage.css';

export const AdminPage = () => {
	return (
		<div className={style.wrapper}>
			<AppBar />
			<div className={style.adminPage}>
				<AdminDashboard />
			</div>
		</div>
	);
};
