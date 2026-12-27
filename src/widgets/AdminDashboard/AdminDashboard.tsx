import {NavLink, Outlet} from 'react-router-dom';

import {ROUTES} from '@/consts/routes';

import * as style from './AdminDashboard.css';
import {useAdminReactions, useAdminRoles, useAdminUsers} from './hooks';
import {ReactionsSection} from './sections/ReactionsSection';
import {RolesSection} from './sections/RolesSection';
import {UsersSection} from './sections/UsersSection';
import type {AdminSection} from './types';

const sections: {value: AdminSection; to: string; label: string}[] = [
	{value: 'users', to: ROUTES.ADMIN_USERS, label: 'Пользователи'},
	{value: 'roles', to: ROUTES.ADMIN_ROLES, label: 'Роли'},
	{value: 'reactions', to: ROUTES.ADMIN_REACTIONS, label: 'Реакции'},
];

export const UsersRoute = () => {
	const users = useAdminUsers();
	const roles = useAdminRoles();

	return (
		<UsersSection
			users={users.data ?? []}
			roles={roles.data ?? []}
			isLoading={users.isPending}
			error={users.error}
			onRetry={() => {
				void users.refetch();
			}}
		/>
	);
};

export const RolesRoute = () => {
	const roles = useAdminRoles();

	return (
		<RolesSection
			roles={roles.data ?? []}
			isLoading={roles.isPending}
			error={roles.error}
			onRetry={() => {
				void roles.refetch();
			}}
		/>
	);
};

export const ReactionsRoute = () => {
	const reactions = useAdminReactions();

	return (
		<ReactionsSection
			reactions={reactions.data ?? []}
			isLoading={reactions.isPending}
			error={reactions.error}
			onRetry={() => {
				void reactions.refetch();
			}}
		/>
	);
};

export const AdminDashboard = () => {
	const users = useAdminUsers();
	const roles = useAdminRoles();
	const reactions = useAdminReactions();

	const counts: Record<AdminSection, number | undefined> = {
		users: users.data?.length,
		roles: roles.data?.length,
		reactions: reactions.data?.length,
	};

	return (
		<div className={style.layout}>
			<nav className={style.nav} aria-label="Разделы админ-панели">
				<h2 className={style.navTitle}>Администрирование</h2>
				{sections.map((item) => (
					<NavLink key={item.value} to={item.to} className={style.navItem}>
						<span>{item.label}</span>
						{counts[item.value] !== undefined && (
							<span className={style.count}>{counts[item.value]}</span>
						)}
					</NavLink>
				))}
			</nav>

			<main className={style.main}>
				<div className={style.panel}>
					<Outlet />
				</div>
			</main>
		</div>
	);
};
