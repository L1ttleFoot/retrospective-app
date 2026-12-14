import {AdminDashboard} from '@/src/widgets/AdminDashboard';

import * as style from './AdminPage.css';

export const AdminPage = () => {
	return (
		<div className={style.adminPage}>
			<AdminDashboard />
		</div>
	);
};
