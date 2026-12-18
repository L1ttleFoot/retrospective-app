import {ChevronLeft} from 'lucide-react';
import {Link} from 'react-router-dom';

import {ROUTES} from '@/consts/routes';
import {AdminDashboard} from '@/src/widgets/AdminDashboard';
import {Settings} from '@/src/widgets/Settings';

import * as style from './AdminPage.css';

export const AdminPage = () => {
	return (
		<div className={style.page}>
			<header className={style.header}>
				<Link className={style.backLink} to={ROUTES.HOME}>
					<ChevronLeft size={15} aria-hidden="true" />К доскам
				</Link>
				<h1 className={style.title}>Админ-панель</h1>
				<div className={style.settings}>
					<Settings />
				</div>
			</header>
			<div className={style.adminPage}>
				<AdminDashboard />
			</div>
		</div>
	);
};
