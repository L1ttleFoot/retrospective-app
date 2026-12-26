import axios from 'axios';
import {Pencil} from 'lucide-react';
import {useId, useState} from 'react';
import {useForm} from 'react-hook-form';

import {useAuth} from '@/store/useAuth';
import {toasts} from '@/store/useToasts';
import {Button} from '@/ui/Button';
import {ErrorState} from '@/ui/ErrorState';
import {IconButton} from '@/ui/IconButton';
import {Input} from '@/ui/Input';
import {LoadingSpiner} from '@/ui/LoadingSpiner';

import * as style from '../AdminDashboard.css';
import {getAdminErrorMessage} from '../api';
import {Drawer} from '../Drawer';
import {useCreateUser, useUpdateUserRoles} from '../hooks';
import type {AdminRole, AdminUser} from '../types';

export type UsersSectionProps = {
	users: AdminUser[];
	roles: AdminRole[];
	isLoading: boolean;
	error: unknown;
	onRetry: () => void;
};

type DrawerState = {mode: 'create'} | {mode: 'edit'; user: AdminUser} | null;

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,32}$/;
const USERNAME_ERROR = 'Логин: 3–32 символа, латиница, цифры и _';
const PASSWORD_ERROR = 'Пароль должен быть не короче 6 символов';

const getUserName = (user: AdminUser) => user.displayName || user.username || 'Гость';

const getUserSubtitle = (user: AdminUser) =>
	user.isGuest ? 'гость' : user.username ? `@${user.username}` : '';

const getAvatarLetter = (user: AdminUser) =>
	Array.from(user.displayName || user.username || 'Г')[0]?.toUpperCase() ?? '';

type RoleCheckboxesProps = {roles: AdminRole[]; selected: number[]; onToggle: (id: number) => void};

const RoleCheckboxes = ({roles, selected, onToggle}: RoleCheckboxesProps) => {
	const labelId = useId();

	return (
		<div>
			<span id={labelId} className={style.fieldLabel}>
				Роли
			</span>
			<div role="group" aria-labelledby={labelId} className={style.checkList}>
				{roles.map((role) => (
					<label key={role.id} className={style.checkRow}>
						<input
							type="checkbox"
							className={style.checkbox}
							checked={selected.includes(role.id)}
							onChange={() => onToggle(role.id)}
						/>
						<span>{role.role}</span>
						{role.role === 'ADMIN' && <span className={style.muted}>доступ к админке</span>}
					</label>
				))}
			</div>
		</div>
	);
};

const toggleId = (ids: number[], id: number) =>
	ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];

type CreateUserFormProps = {roles: AdminRole[]; onClose: () => void};

type CreateUserValues = {username: string; password: string};

const CreateUserForm = ({roles, onClose}: CreateUserFormProps) => {
	const createUser = useCreateUser();
	const [roleIds, setRoleIds] = useState<number[]>([]);
	const {
		register,
		clearErrors,
		handleSubmit,
		setError,
		formState: {errors},
	} = useForm<CreateUserValues>({mode: 'onSubmit', defaultValues: {username: '', password: ''}});

	const onSubmit = async (values: CreateUserValues) => {
		clearErrors();

		try {
			await createUser.mutateAsync({
				username: values.username.trim(),
				password: values.password,
				roleIds,
			});
			toasts.success('Пользователь создан');
			onClose();
		} catch (err) {
			const message = getAdminErrorMessage(err);

			if (axios.isAxiosError(err) && err.response?.status === 409) {
				setError('username', {type: 'server', message});
			} else {
				setError('root', {type: 'server', message});
			}
		}
	};

	return (
		<form className={style.form} noValidate onSubmit={handleSubmit(onSubmit)}>
			<Input
				label="Логин"
				autoComplete="off"
				error={!!errors.username}
				errorText={errors.username?.message}
				{...register('username', {
					validate: (value) => USERNAME_PATTERN.test(value.trim()) || USERNAME_ERROR,
				})}
			/>
			<Input
				label="Пароль"
				type="password"
				autoComplete="new-password"
				error={!!errors.password}
				errorText={errors.password?.message}
				{...register('password', {
					validate: (value) => Array.from(value).length >= 6 || PASSWORD_ERROR,
				})}
			/>
			<RoleCheckboxes
				roles={roles}
				selected={roleIds}
				onToggle={(id) => setRoleIds((current) => toggleId(current, id))}
			/>
			<p className={style.hint}>Без роли USER пользователь не сможет создавать доски</p>
			{errors.root?.message && (
				<div className={style.fieldError} role="alert">
					{errors.root.message}
				</div>
			)}
			<div className={style.formActions}>
				<Button type="submit" disabled={createUser.isPending}>
					Создать
				</Button>
			</div>
		</form>
	);
};

type EditUserRolesFormProps = {user: AdminUser; roles: AdminRole[]; onClose: () => void};

const EditUserRolesForm = ({user, roles, onClose}: EditUserRolesFormProps) => {
	const updateUserRoles = useUpdateUserRoles();
	const [roleIds, setRoleIds] = useState<number[]>(() =>
		user.roles
			.map((name) => roles.find((role) => role.role === name)?.id)
			.filter((id): id is number => id !== undefined),
	);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const subtitle = getUserSubtitle(user);

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setErrorMessage(null);

		try {
			await updateUserRoles.mutateAsync({id: user.id, roleIds});
			toasts.success('Роли обновлены');
			onClose();
		} catch (err) {
			setErrorMessage(getAdminErrorMessage(err));
		}
	};

	return (
		<form className={style.form} onSubmit={handleSubmit}>
			<div className={style.userSummary}>
				<div className={style.avatar} aria-hidden="true">
					{getAvatarLetter(user)}
				</div>
				<div className={style.userInfo}>
					<span className={style.userName}>{getUserName(user)}</span>
					{subtitle && <span className={style.userMeta}>{subtitle}</span>}
				</div>
			</div>
			<RoleCheckboxes
				roles={roles}
				selected={roleIds}
				onToggle={(id) => setRoleIds((current) => toggleId(current, id))}
			/>
			{errorMessage && (
				<div className={style.fieldError} role="alert">
					{errorMessage}
				</div>
			)}
			<div className={style.formActions}>
				<Button type="submit" disabled={updateUserRoles.isPending}>
					Сохранить
				</Button>
			</div>
		</form>
	);
};

export const UsersSection = ({users, roles, isLoading, error, onRetry}: UsersSectionProps) => {
	const [query, setQuery] = useState('');
	const [drawer, setDrawer] = useState<DrawerState>(null);
	const currentUser = useAuth((state) => state.userData);

	const normalizedQuery = query.trim().toLowerCase();
	const filteredUsers = normalizedQuery
		? users.filter((user) =>
				[user.displayName, user.username].some((value) =>
					value.toLowerCase().includes(normalizedQuery),
				),
			)
		: users;

	return (
		<>
			<div className={style.sectionHead}>
				<h2 className={style.sectionTitle}>Пользователи</h2>
				<span className={style.sectionCount}>· {filteredUsers.length}</span>
				<div className={style.sectionActions}>
					<input
						className={style.searchInput}
						type="search"
						aria-label="Поиск по пользователям"
						placeholder="Поиск по логину или имени"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
					/>
					<Button compact type="button" onClick={() => setDrawer({mode: 'create'})}>
						+ Пользователь
					</Button>
				</div>
			</div>

			{isLoading ? (
				<LoadingSpiner />
			) : error ? (
				<ErrorState error={error} onRetry={onRetry} />
			) : filteredUsers.length === 0 ? (
				<p className={style.empty}>
					{normalizedQuery ? `Ничего не найдено по запросу «${query.trim()}»` : 'Пока пусто…'}
				</p>
			) : (
				<div className={style.tableWrap}>
					<table className={style.table}>
						<thead>
							<tr>
								<th className={style.th}>Пользователь</th>
								<th className={style.th}>Роли</th>
								<th className={style.th}>Действия</th>
							</tr>
						</thead>
						<tbody>
							{filteredUsers.map((user) => {
								const name = getUserName(user);
								const subtitle = getUserSubtitle(user);
								const isSelf = currentUser?.id === user.id;

								return (
									<tr key={user.id}>
										<td className={style.td}>
											<div className={style.userCell}>
												<div className={style.avatar} aria-hidden="true">
													{getAvatarLetter(user)}
												</div>
												<div className={style.userInfo}>
													<span className={style.userName}>{name}</span>
													{subtitle && <span className={style.userMeta}>{subtitle}</span>}
												</div>
											</div>
										</td>
										<td className={style.td}>
											{user.roles.length > 0 ? (
												<div className={style.chips}>
													{user.roles.map((role) => (
														<span
															key={role}
															className={
																role === 'ADMIN' ? `${style.chip} ${style.chipAdmin}` : style.chip
															}
														>
															{role}
														</span>
													))}
												</div>
											) : (
												<span className={style.muted}>без ролей</span>
											)}
										</td>
										<td className={`${style.td} ${style.actionsCell}`}>
											<IconButton
												size="small"
												withTheme
												aria-label={`Изменить роли ${name}`}
												title={isSelf ? 'Нельзя менять свои роли' : undefined}
												disabled={isSelf}
												onClick={() => setDrawer({mode: 'edit', user})}
											>
												<Pencil size={16} aria-hidden="true" />
											</IconButton>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			)}

			{drawer?.mode === 'create' && (
				<Drawer title="Новый пользователь" onClose={() => setDrawer(null)}>
					<CreateUserForm roles={roles} onClose={() => setDrawer(null)} />
				</Drawer>
			)}
			{drawer?.mode === 'edit' && (
				<Drawer title="Роли пользователя" onClose={() => setDrawer(null)}>
					<EditUserRolesForm user={drawer.user} roles={roles} onClose={() => setDrawer(null)} />
				</Drawer>
			)}
		</>
	);
};
