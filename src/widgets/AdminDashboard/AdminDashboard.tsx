import {useState} from 'react';

import * as style from './AdminDashboard.css';
import {useAdminReactions, useAdminRoles, useAdminUsers} from './hooks';
import {ReactionsSection} from './sections/ReactionsSection';
import {RolesSection} from './sections/RolesSection';
import {UsersSection} from './sections/UsersSection';
import type {AdminSection} from './types';

const sections: {value: AdminSection; label: string}[] = [
	{value: 'users', label: 'Пользователи'},
	{value: 'roles', label: 'Роли'},
	{value: 'reactions', label: 'Реакции'},
];

export const AdminDashboard = () => {
	const [section, setSection] = useState<AdminSection>('users');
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
					<button
						key={item.value}
						type="button"
						className={style.navItem}
						aria-current={section === item.value ? 'page' : undefined}
						onClick={() => setSection(item.value)}
					>
						<span>{item.label}</span>
						{counts[item.value] !== undefined && (
							<span className={style.count}>{counts[item.value]}</span>
						)}
					</button>
				))}
			</nav>

			<main className={style.main}>
				<div className={style.panel}>
					{section === 'users' && (
						<UsersSection
							users={users.data ?? []}
							roles={roles.data ?? []}
							isLoading={users.isPending}
							error={users.error}
							onRetry={() => {
								void users.refetch();
							}}
						/>
					)}
					{section === 'roles' && (
						<RolesSection
							roles={roles.data ?? []}
							isLoading={roles.isPending}
							error={roles.error}
							onRetry={() => {
								void roles.refetch();
							}}
						/>
					)}
					{section === 'reactions' && (
						<ReactionsSection
							reactions={reactions.data ?? []}
							isLoading={reactions.isPending}
							error={reactions.error}
							onRetry={() => {
								void reactions.refetch();
							}}
						/>
					)}
				</div>
			</main>
		</div>
	);
};
